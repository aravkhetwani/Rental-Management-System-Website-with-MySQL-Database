import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { User, UserRole } from '../types';
import { useApp } from '../contexts/AppContext';
import { Building2, UserCheck, ClipboardCheck, Users } from 'lucide-react';
import ApiService, { mapApiUserToAppUser } from '../services/apiService';

export default function AuthPage() {
  const { setCurrentUser } = useApp();
  const [isSignup, setIsSignup] = useState(false);
  const [signupStep, setSignupStep] = useState<'role' | 'form'>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Signup form
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    mobileNo: '',
    email: '',
    password: '',
    aadharNumber: '',
  });

  const calculateAge = (dob: string): number => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      console.log('🔄 Attempting login...');
      const result = await ApiService.login(loginEmail, loginPassword);
      
      if (result.token) {
        // Save token to localStorage
        localStorage.setItem('token', result.token);
        
        // Map API user to your app user format
        const appUser = mapApiUserToAppUser(result.user);
        localStorage.setItem('user', JSON.stringify(appUser));
        
        setCurrentUser(appUser);
        console.log('✅ Login successful!', appUser);
        
        // Show success message
        alert(`Welcome back, ${appUser.firstName}! Redirecting to dashboard...`);
      }
    } catch (error) {
      console.error('Login failed:', error);
      alert('Login failed: ' + (error instanceof Error ? error.message : 'Please check your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    
    setLoading(true);

    try {
      // Map your app role to API user type
      const roleMap = {
        'tenant': 'tenant',
        'landlord': 'landlord',
        'surveyor': 'surveyor', 
        'relationshipManager': 'relationship_manager'
      };

      const userType = roleMap[selectedRole];
      const age = calculateAge(formData.dateOfBirth);

      const registrationData = {
        first_name: formData.firstName,
        middle_name: formData.middleName || '',
        last_name: formData.lastName,
        email: formData.email,
        date_of_birth: formData.dateOfBirth,
        mobile_no: formData.mobileNo,
        aadhar_number: formData.aadharNumber,
        password: formData.password
      };

      console.log('🔄 Registering user...', registrationData);
      const result = await ApiService.register(registrationData, userType);
      
      if (result.userId) {
        alert('🎉 Registration successful! You can now login with your credentials.');
        
        // Reset form and go back to login
        setIsSignup(false);
        setSignupStep('role');
        setSelectedRole(null);
        setFormData({
          firstName: '',
          middleName: '',
          lastName: '',
          dateOfBirth: '',
          mobileNo: '',
          email: '',
          password: '',
          aadharNumber: '',
        });
        
        // Pre-fill login email
        setLoginEmail(registrationData.email);
      }
    } catch (error) {
      console.error('Registration failed:', error);
      alert('Registration failed: ' + (error instanceof Error ? error.message : 'Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const roleCards = [
    {
      role: 'tenant' as UserRole,
      title: 'Tenant',
      description: 'Find and rent properties',
      icon: Users,
      color: 'bg-blue-50 hover:bg-blue-100 border-blue-200',
    },
    {
      role: 'landlord' as UserRole,
      title: 'Landlord',
      description: 'List and manage properties',
      icon: Building2,
      color: 'bg-green-50 hover:bg-green-100 border-green-200',
    },
    {
      role: 'relationshipManager' as UserRole,
      title: 'Relationship Manager',
      description: 'Manage contracts and relationships',
      icon: UserCheck,
      color: 'bg-purple-50 hover:bg-purple-100 border-purple-200',
    },
    {
      role: 'surveyor' as UserRole,
      title: 'Surveyor',
      description: 'Verify and rate properties',
      icon: ClipboardCheck,
      color: 'bg-orange-50 hover:bg-orange-100 border-orange-200',
    },
  ];

  if (isSignup && signupStep === 'role') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <Card>
            <CardHeader>
              <CardTitle>Select Your Role</CardTitle>
              <CardDescription>Choose how you want to use the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roleCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.role}
                      onClick={() => {
                        setSelectedRole(card.role);
                        setSignupStep('form');
                      }}
                      className={`p-6 border-2 rounded-lg text-left transition-colors ${card.color}`}
                    >
                      <Icon className="w-12 h-12 mb-3" />
                      <h3 className="mb-2">{card.title}</h3>
                      <p className="text-sm text-gray-600">{card.description}</p>
                    </button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setIsSignup(false);
                  setSignupStep('role');
                  setSelectedRole(null);
                }}
                className="w-full mt-4"
              >
                Back to Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isSignup && signupStep === 'form') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <Card>
            <CardHeader>
              <CardTitle>
                Register as {roleCards.find(r => r.role === selectedRole)?.title}
              </CardTitle>
              <CardDescription>Create your account</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      required
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="middleName">Middle Name</Label>
                    <Input
                      id="middleName"
                      value={formData.middleName}
                      onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      required
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    />
                </div>
                
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      required
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    />
                    {formData.dateOfBirth && (
                      <p className="text-sm text-gray-600 mt-1">
                        Age: {calculateAge(formData.dateOfBirth)} years
                      </p>
                    )}
                </div>
                
                <div>
                  <Label htmlFor="mobileNo">Mobile Number</Label>
                  <Input
                    id="mobileNo"
                    type="tel"
                    required
                    value={formData.mobileNo}
                    onChange={(e) => setFormData({ ...formData, mobileNo: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                
                {(selectedRole === 'tenant' || selectedRole === 'landlord') && (
                  <div>
                    <Label htmlFor="aadharNumber">Aadhar Number</Label>
                    <Input
                      id="aadharNumber"
                      required
                      value={formData.aadharNumber}
                      onChange={(e) => setFormData({ ...formData, aadharNumber: e.target.value })}
                    />
                  </div>
                )}
                
                {selectedRole === 'surveyor' && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-700">
                      Your Surveyor ID will be auto-generated upon registration.
                    </p>
                  </div>
                )}
                
                {selectedRole === 'relationshipManager' && (
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-sm text-gray-700">
                      Your Manager ID will be auto-generated upon registration.
                    </p>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSignupStep('role');
                      setFormData({
                        firstName: '',
                        middleName: '',
                        lastName: '',
                        dateOfBirth: '',
                        mobileNo: '',
                        email: '',
                        password: '',
                        aadharNumber: '',
                      });
                    }}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Login view
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>Rental Management System</CardTitle>
            <CardDescription>Login to your account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </Button>
              
              <div className="text-center">
                <Button
                  type="button"
                  variant="link"
                  onClick={() => {
                    setIsSignup(true);
                    setSignupStep('role');
                  }}
                >
                  Don't have an account? Sign Up
                </Button>
              </div>

              {/* Test credentials hint */}
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 text-center">
                  <strong>Test Account:</strong><br/>
                  Email: arun.sharma@example.com<br/>
                  Password: anything
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}