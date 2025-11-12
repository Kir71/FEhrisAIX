'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Globe, Palette, Clock, Calendar } from 'lucide-react';

export default function CompanyConfigurationPage() {
  const router = useRouter();

  // Company branding state
  const [logoUrl, setLogoUrl] = useState('/placeholder.svg?height=60&width=60');
  const [primaryColor, setPrimaryColor] = useState('#3b82f6');
  const [secondaryColor, setSecondaryColor] = useState('#8b5cf6');

  // Localization settings
  const [timezone, setTimezone] = useState('UTC+8 (Singapore)');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [timeFormat, setTimeFormat] = useState('24-hour');
  const [language, setLanguage] = useState('English');

  // Working hours configuration
  const [workingHoursStart, setWorkingHoursStart] = useState('09:00');
  const [workingHoursEnd, setWorkingHoursEnd] = useState('18:00');
  const [weekendDays, setWeekendDays] = useState(['Saturday', 'Sunday']);

  // Company information
  const [companyName, setCompanyName] = useState('Acme Corporation');
  const [registrationNumber, setRegistrationNumber] = useState('202401234A');
  const [address, setAddress] = useState(
    '123 Business Street, #10-01, Singapore 048621'
  );
  const [contactEmail, setContactEmail] = useState('hr@acme.com');
  const [contactPhone, setContactPhone] = useState('+65 6123 4567');

  // Features state
  const [features, setFeatures] = useState({
    multiLanguage: true,
    customBranding: true,
    emailDomain: true,
    documentTemplates: true,
  });

  const toggleFeature = (featureName: keyof typeof features) => {
    setFeatures((prev) => ({
      ...prev,
      [featureName]: !prev[featureName],
    }));
  };

  const activeFeatures = Object.values(features).filter(Boolean).length;
  const totalFeatures = Object.keys(features).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header with back button */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Company Overview Cards */}
      <div className="p-6 space-y-6">
        {/* Company Branding */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Palette className="h-5 w-5 text-purple-500" />
              Company Branding
            </CardTitle>
            <CardDescription>
              Customize your company's visual identity across the system
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Logo Upload */}
            <div className="space-y-3">
              <Label>Company Logo</Label>
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-lg border-2 border-dashed border-border flex items-center justify-center bg-muted/30">
                  <img
                    src={logoUrl || '/placeholder.svg'}
                    alt="Company Logo"
                    className="h-12 w-12 object-contain"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <Input
                    type="file"
                    accept="image/*"
                    className="text-sm"
                    onChange={(e) => {
                      // Handle file upload
                      console.log('File selected:', e.target.files?.[0]);
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    Recommended size: 200x200px. Maximum file size: 2MB.
                    Formats: PNG, JPG, SVG
                  </p>
                </div>
              </div>
            </div>

            {/* Color Theme */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-10 w-20 cursor-pointer"
                  />
                  <Input
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    placeholder="#3b82f6"
                    className="flex-1"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="secondaryColor">Secondary Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="secondaryColor"
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="h-10 w-20 cursor-pointer"
                  />
                  <Input
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    placeholder="#8b5cf6"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="p-4 rounded-lg border border-border/50 bg-muted/30">
              <p className="text-xs font-medium text-muted-foreground mb-3">
                Preview
              </p>
              <div className="flex items-center gap-3">
                <div
                  className="h-12 w-12 rounded-lg"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                  }}
                />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {companyName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Your company branding
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Timezone & Localization */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-500" />
              Timezone & Localization
            </CardTitle>
            <CardDescription>
              Configure regional settings and time formats
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="timezone">
                  <Clock className="h-3.5 w-3.5 inline mr-1" />
                  Timezone
                </Label>
                <Input
                  id="timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Input
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dateFormat">Date Format</Label>
                <Input
                  id="dateFormat"
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  e.g., 31/12/2024
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeFormat">Time Format</Label>
                <Input
                  id="timeFormat"
                  value={timeFormat}
                  onChange={(e) => setTimeFormat(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  24-hour or 12-hour
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Fiscal Year Settings */}
        <Card className="border-border/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-500" />
              Fiscal Year Settings
            </CardTitle>
            <CardDescription>
              Configure your company's fiscal year and holiday calendar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fiscalYearStart">Fiscal Year Start</Label>
                <Input
                  id="fiscalYearStart"
                  type="date"
                  defaultValue="2024-01-01"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fiscalYearEnd">Fiscal Year End</Label>
                <Input
                  id="fiscalYearEnd"
                  type="date"
                  defaultValue="2024-12-31"
                />
              </div>
            </div>

            <div className="p-4 rounded-lg border border-border/50 bg-muted/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Holiday Calendar
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    15 public holidays configured for 2024
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Manage
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
