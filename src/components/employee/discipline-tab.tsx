import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertTriangle,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getEmployeeDisciplineWarningLetters } from '@/services/api/employee';

interface DisciplineTabProps {
  employeeId: number;
}

interface DisciplineData {
  year: number;
  previousYear: number;
  yearTotal: number;
  previousYearTotal: number;
  monthlyData: Record<string, number[]>; // Month -> array of weekly counts
}

export function DisciplineTab({ employeeId }: DisciplineTabProps) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<string>(String(currentYear));
  const [disciplineData, setDisciplineData] = useState<DisciplineData | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const months = [
    { name: 'JAN', key: 'january', days: 31 },
    { name: 'FEB', key: 'february', days: 28 },
    { name: 'MAR', key: 'march', days: 31 },
    { name: 'APR', key: 'april', days: 30 },
    { name: 'MAY', key: 'may', days: 31 },
    { name: 'JUNE', key: 'june', days: 30 },
    { name: 'JULY', key: 'july', days: 31 },
    { name: 'AUG', key: 'august', days: 31 },
    { name: 'SEPT', key: 'september', days: 30 },
    { name: 'OCT', key: 'october', days: 31 },
    { name: 'NOV', key: 'november', days: 30 },
    { name: 'DEC', key: 'december', days: 31 },
  ];

  // Fetch discipline data when employeeId or selectedYear changes
  useEffect(() => {
    const fetchDisciplineData = async () => {
      if (employeeId && selectedYear) {
        setLoading(true);
        try {
          const response = await getEmployeeDisciplineWarningLetters(
            String(employeeId),
            selectedYear
          );

          if (response.ok && response.data) {
            const fullResponse = response.data as any;
            const data = fullResponse.data || {};
            setDisciplineData({
              year: data.year || new Date().getFullYear(),
              previousYear: data.previousYear || new Date().getFullYear() - 1,
              yearTotal: data.yearTotal || 0,
              previousYearTotal: data.previousYearTotal || 0,
              monthlyData: data.monthlyData || {},
            });
          }
        } catch (err) {
          console.error('Failed to fetch warning letters', err);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchDisciplineData();
  }, [employeeId, selectedYear]);

  // Calculate total for selected year
  const yearTotal = useMemo(() => {
    if (!disciplineData) return 0;
    return disciplineData.yearTotal;
  }, [disciplineData]);

  // Calculate weeks for each month
  const getWeeksInMonth = (monthIndex: number, year: number) => {
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    return Math.ceil(daysInMonth / 7);
  };

  if (loading && !disciplineData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
          <p className="text-muted-foreground">Loading discipline records...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Single Card with Summary on Left and Chart on Right */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Warning Letters Count
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="space-y-6">
            {/* Summary Section - Top */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-muted-foreground">Summary</h3>
              <div className="flex items-center gap-8">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Total This Year</p>
                  <p className="text-3xl font-bold text-blue-600">{yearTotal}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Total Previous Year</p>
                  <p className="text-2xl font-bold text-gray-600">
                    {disciplineData?.previousYearTotal || 0}
                  </p>
                </div>
              </div>
              <div className="border-t pt-4"></div>
            </div>

            {/* Chart Section - Full Width Below */}
            <div className="space-y-6">
              {/* Year Selector */}
              <div>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={String(year)}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* First Half - Months 1-6 */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="border px-2 py-1 bg-muted/50 text-left text-xs font-semibold text-muted-foreground w-28">
                        Month / Week
                      </th>
                      {months.slice(0, 6).map((month) => {
                        const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                        return (
                          <th
                            key={month.key}
                            className="border px-1 py-1 bg-muted/50 text-center text-xs font-semibold text-muted-foreground"
                            colSpan={weeksCount}
                          >
                            {month.name}
                          </th>
                        );
                      })}
                    </tr>
                    <tr>
                      <th className="border px-2 py-1 bg-muted/30 text-left text-xs font-semibold text-muted-foreground w-28"></th>
                      {months.slice(0, 6).map((month) => {
                        const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                        return Array.from({ length: weeksCount }, (_, i) => (
                          <th
                            key={`${month.key}-week${i + 1}`}
                            className="border px-1 py-1 bg-muted/30 text-center text-xs font-semibold text-muted-foreground w-8"
                          >
                            W{i + 1}
                          </th>
                        ));
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border px-2 py-2 bg-muted/20 font-medium text-xs w-28">
                        Count
                      </td>
                      {disciplineData &&
                        months.slice(0, 6).map((month) => {
                          const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                          const weekData = disciplineData.monthlyData[month.key] || [];
                          return Array.from({ length: weeksCount }, (_, i) => (
                            <td
                              key={`${month.key}-week${i + 1}`}
                              className="border px-1 py-2 text-center"
                            >
                              <div className="flex items-center justify-center">
                                {weekData[i] !== undefined ? (
                                  <Badge
                                    variant={weekData[i] > 0 ? 'destructive' : 'outline'}
                                    className="text-xs font-semibold"
                                  >
                                    {weekData[i]}
                                  </Badge>
                                ) : (
                                  <span className="text-xs text-muted-foreground">—</span>
                                )}
                              </div>
                            </td>
                          ));
                        })}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Second Half - Months 7-12 */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="border px-2 py-1 bg-muted/50 text-left text-xs font-semibold text-muted-foreground w-28">
                        Month / Week
                      </th>
                      {months.slice(6, 12).map((month) => {
                        const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                        return (
                          <th
                            key={month.key}
                            className="border px-1 py-1 bg-muted/50 text-center text-xs font-semibold text-muted-foreground"
                            colSpan={weeksCount}
                          >
                            {month.name}
                          </th>
                        );
                      })}
                    </tr>
                    <tr>
                      <th className="border px-2 py-1 bg-muted/30 text-left text-xs font-semibold text-muted-foreground w-28"></th>
                      {months.slice(6, 12).map((month) => {
                        const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                        return Array.from({ length: weeksCount }, (_, i) => (
                          <th
                            key={`${month.key}-week${i + 1}`}
                            className="border px-1 py-1 bg-muted/30 text-center text-xs font-semibold text-muted-foreground w-8"
                          >
                            W{i + 1}
                          </th>
                        ));
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border px-2 py-2 bg-muted/20 font-medium text-xs w-28">
                        Count
                      </td>
                      {disciplineData &&
                        months.slice(6, 12).map((month) => {
                          const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                          const weekData = disciplineData.monthlyData[month.key] || [];
                          return Array.from({ length: weeksCount }, (_, i) => (
                            <td
                              key={`${month.key}-week${i + 1}`}
                              className="border px-1 py-2 text-center"
                            >
                              <div className="flex items-center justify-center">
                                {weekData[i] !== undefined ? (
                                  <Badge
                                    variant={weekData[i] > 0 ? 'destructive' : 'outline'}
                                    className="text-xs font-semibold"
                                  >
                                    {weekData[i]}
                                  </Badge>
                                ) : (
                                  <span className="text-xs text-muted-foreground">—</span>
                                )}
                              </div>
                            </td>
                          ));
                        })}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Footer Note */}
              <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
                <p>
                  This chart displays warning letters issued during each week of the selected year.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
