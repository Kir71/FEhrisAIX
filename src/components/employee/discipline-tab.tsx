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

interface DisciplineTabProps {
  employeeNo: string;
}

interface DisciplineData {
  year: number;
  previousYear: number;
  monthlyData: Record<string, number[]>; // Month -> array of weekly counts
}

export function DisciplineTab({ employeeNo }: DisciplineTabProps) {
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [disciplineData, setDisciplineData] = useState<DisciplineData | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  const currentYear = new Date().getFullYear();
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

  // Initialize with current year
  useEffect(() => {
    if (!selectedYear) {
      setSelectedYear(String(currentYear));
    }
  }, []);

  // Fetch discipline data (placeholder - integrate with actual API)
  useEffect(() => {
    if (employeeNo && selectedYear) {
      setLoading(true);
      // TODO: Replace with actual API call to fetch discipline records
      // For now, return mock data
      setTimeout(() => {
        setDisciplineData({
          year: 0,
          previousYear: 0,
          monthlyData: {
            january: [0, 0, 0, 0, 0],
            february: [0, 0, 0, 0, 0],
            march: [0, 0, 0, 0, 0],
            april: [0, 0, 0, 0, 0],
            may: [0, 0, 0, 0, 0],
            june: [0, 0, 0, 0, 0],
            july: [0, 0, 0, 0, 0],
            august: [0, 0, 0, 0, 0],
            september: [0, 0, 0, 0, 0],
            october: [0, 0, 0, 0, 0],
            november: [0, 0, 0, 0, 0],
            december: [0, 0, 0, 0, 0],
          },
        });
        setLoading(false);
      }, 500);
    }
  }, [employeeNo, selectedYear]);

  // Calculate total for selected year
  const yearTotal = useMemo(() => {
    if (!disciplineData) return 0;
    return Object.values(disciplineData.monthlyData).reduce(
      (sum, weeks) => sum + weeks.reduce((weekSum, count) => weekSum + count, 0),
      0
    );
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
    <div className="space-y-6">
      {/* Discipline Summary Card */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Warning Letters Count
            </CardTitle>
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

          {/* Summary Stats */}
          <div className="flex items-center gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total This Year</p>
              <p className="text-2xl font-bold">{yearTotal}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total Previous Year</p>
              <p className="text-2xl font-bold">{disciplineData?.previousYear || 0}</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Monthly Warning Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Count on 'Warning' letter. Indicate based on Year, month and weeks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border px-3 py-2 bg-muted/50 text-left text-xs font-semibold text-muted-foreground h-16">
                    <div className="flex items-center h-full">Month / Week</div>
                  </th>
                  {months.map((month) => {
                    const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                    return (
                      <th
                        key={month.key}
                        className="border px-2 py-2 bg-muted/50 text-center text-xs font-semibold text-muted-foreground"
                        colSpan={weeksCount}
                      >
                        {month.name}
                      </th>
                    );
                  })}
                </tr>
                <tr>
                  <th className="border px-3 py-2 bg-muted/30 text-left text-xs font-semibold text-muted-foreground"></th>
                  {months.map((month) => {
                    const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                    return Array.from({ length: weeksCount }, (_, i) => (
                      <th
                        key={`${month.key}-week${i + 1}`}
                        className="border px-2 py-2 bg-muted/30 text-center text-xs font-semibold text-muted-foreground w-12"
                      >
                        W{i + 1}
                      </th>
                    ));
                  })}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border px-3 py-4 bg-muted/20 font-medium text-sm">
                    Warning Count
                  </td>
                  {disciplineData &&
                    months.map((month) => {
                      const weeksCount = getWeeksInMonth(months.indexOf(month), parseInt(selectedYear));
                      const weekData = disciplineData.monthlyData[month.key] || [];
                      return Array.from({ length: weeksCount }, (_, i) => (
                        <td
                          key={`${month.key}-week${i + 1}`}
                          className="border px-2 py-4 text-center"
                        >
                          <div className="flex items-center justify-center">
                            {weekData[i] ? (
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
        </CardContent>
      </Card>
    </div>
  );
}
