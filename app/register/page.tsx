'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, Network, Shield, Users } from 'lucide-react';
import type { RegisterData } from '@/lib/api';

export default function RegisterPage() {
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<RegisterData>({
    email: '',
    password: '',
    password_confirm: '',
    full_name: '',
    age: 18,
    education_level: 'undergraduate',
    location_type: 'urban',
    digital_literacy: 3,
    informed_consent: false,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: name === 'digital_literacy' ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.password_confirm) {
      setError('Passwords do not match');
      return;
    }

    if (!formData.informed_consent) {
      setError('You must provide informed consent to participate in this study');
      return;
    }

    if (formData.age < 18) {
      setError('You must be at least 18 years old to participate');
      return;
    }

    setIsLoading(true);
    try {
      await register(formData);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string; message?: string } } };
      setError(error.response?.data?.detail || error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        {/* Left side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-card p-12">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Network className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-2xl font-semibold text-foreground">RumorTrace</span>
            </div>
          </div>
          
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-foreground text-balance">
                Research Platform for Information Propagation Studies
              </h1>
              <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                Join our academic research study on how information spreads through social networks. 
                Your participation helps advance our understanding of digital information dynamics.
              </p>
            </div>
            
            <div className="grid gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <Shield className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">Privacy Protected</h3>
                  <p className="text-sm text-muted-foreground">All data is anonymized and used solely for academic research purposes.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
                  <Users className="h-5 w-5 text-secondary-foreground" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">IRB Approved</h3>
                  <p className="text-sm text-muted-foreground">This study has been reviewed and approved by the East West University ethics committee.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground">
            <p>East West University, Bangladesh</p>
            <p>M.Sc. Thesis Research Project</p>
          </div>
        </div>

        {/* Right side - Registration Form */}
        <div className="flex w-full items-center justify-center p-8 lg:w-1/2">
          <Card className="w-full max-w-md border-border bg-card shadow-sm">
            <CardHeader className="space-y-1">
              <div className="flex items-center gap-2 lg:hidden mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <Network className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="text-xl font-semibold text-foreground">RumorTrace</span>
              </div>
              <CardTitle className="text-2xl font-bold text-foreground">Create an account</CardTitle>
              <CardDescription className="text-muted-foreground">
                Register to participate in the research study
              </CardDescription>
            </CardHeader>
            
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="full_name" className="text-foreground">Full Name</Label>
                  <Input
                    id="full_name"
                    name="full_name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    required
                    className="bg-input border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="bg-input border-border"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-foreground">Password</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Create password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      minLength={8}
                      className="bg-input border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password_confirm" className="text-foreground">Confirm</Label>
                    <Input
                      id="password_confirm"
                      name="password_confirm"
                      type="password"
                      placeholder="Confirm password"
                      value={formData.password_confirm}
                      onChange={handleInputChange}
                      required
                      className="bg-input border-border"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age" className="text-foreground">Age</Label>
                    <Input
                      id="age"
                      name="age"
                      type="number"
                      min={18}
                      max={100}
                      value={formData.age}
                      onChange={handleInputChange}
                      required
                      className="bg-input border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="education_level" className="text-foreground">Education Level</Label>
                    <Select
                      value={formData.education_level}
                      onValueChange={(value) => handleSelectChange('education_level', value)}
                    >
                      <SelectTrigger id="education_level" className="bg-input border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high_school">High School</SelectItem>
                        <SelectItem value="undergraduate">Undergraduate</SelectItem>
                        <SelectItem value="graduate">Graduate</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location_type" className="text-foreground">Location Type</Label>
                    <Select
                      value={formData.location_type}
                      onValueChange={(value) => handleSelectChange('location_type', value)}
                    >
                      <SelectTrigger id="location_type" className="bg-input border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="urban">Urban</SelectItem>
                        <SelectItem value="semi_urban">Semi-Urban</SelectItem>
                        <SelectItem value="rural">Rural</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="digital_literacy" className="text-foreground">Digital Literacy (1-5)</Label>
                    <Select
                      value={formData.digital_literacy.toString()}
                      onValueChange={(value) => handleSelectChange('digital_literacy', value)}
                    >
                      <SelectTrigger id="digital_literacy" className="bg-input border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 - Basic</SelectItem>
                        <SelectItem value="2">2 - Limited</SelectItem>
                        <SelectItem value="3">3 - Moderate</SelectItem>
                        <SelectItem value="4">4 - Proficient</SelectItem>
                        <SelectItem value="5">5 - Expert</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4 space-y-3">
                  <h4 className="font-medium text-foreground text-sm">Informed Consent</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    By participating in this study, you consent to your anonymized interactions being recorded 
                    for academic research purposes. You may withdraw at any time without penalty. Your data 
                    will be stored securely and used only for this research project conducted under the 
                    supervision of East West University.
                  </p>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="informed_consent"
                      checked={formData.informed_consent}
                      onCheckedChange={(checked) =>
                        setFormData(prev => ({ ...prev, informed_consent: checked === true }))
                      }
                    />
                    <Label htmlFor="informed_consent" className="text-sm text-foreground cursor-pointer">
                      I have read and agree to participate in this research study
                    </Label>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-4">
                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={isLoading || !formData.informed_consent}
                >
                  {isLoading ? (
                    <>
                      <Spinner className="mr-2 h-4 w-4" />
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                  Already have an account?{' '}
                  <Link href="/login" className="font-medium text-foreground hover:underline">
                    Sign in
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
