import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { FileText, CheckCircle, Clock, Users, AlertCircle, RefreshCw } from 'lucide-react';
import { Badge } from '../ui/badge';
import { useEffect, useState } from 'react';
import ApiService from '../../services/apiService';
import { Button } from '../ui/button';

export default function RelationshipManagerDashboard() {
  const { currentUser, navigateTo } = useApp();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load contracts directly from API
  const loadContracts = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Loading contracts for relationship manager:', currentUser.id);
      
      // Use the relationship manager's ID directly (not managerId)
      const contractsData = await ApiService.getMyContracts(parseInt(currentUser.id), 'relationship_manager');
      console.log('📋 API Response:', contractsData);
      
      if (contractsData && contractsData.length > 0) {
        // Transform the data to match your Contract interface
        const transformedContracts = contractsData.map((contract: any) => ({
          id: `CON${contract.Contract_ID}`,
          propertyId: contract.Property_ID.toString(),
          propertyAddress: contract.Location || `${contract.Street || ''} ${contract.Area || ''}`.trim() || 'Address not available',
          tenantId: contract.TenantID?.toString(),
          tenantName: ' ' || 'Tenant not assigned',
          landlordId: contract.Landlord_ID.toString(),
          landlordName: contract.Landlord_Name || 'Landlord not available',
          relationshipManagerId: contract.Manager_ID?.toString(),
          relationshipManagerName: contract.Manager_Name || 'No Manager',
          startDate: contract.Start_Date,
          endDate: contract.End_Date,
          deposit: contract.Deposit_Amount || 0,
          rentAmount: contract.Cost || 0,
          status: contract.status || 'active',
        }));
        
        setContracts(transformedContracts);
      } else {
        // No contracts found
        setContracts([]);
      }
      
    } catch (error) {
      console.error('❌ Error loading contracts:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContracts();
  }, [currentUser]);

  // Use the contracts we loaded from API
  const managedContracts = contracts;

  // Update status filtering
  const activeContracts = managedContracts.filter(c => c.status === 'active');
  const pendingContracts = managedContracts.filter(c => c.status === 'pending' || c.status === 'upcoming');
  const completedContracts = managedContracts.filter(c => c.status === 'completed' || c.status === 'expired');

  const stats = [
    {
      title: 'Total Contracts',
      value: managedContracts.length,
      icon: FileText,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100',
      onClick: () => navigateTo('contracts'),
    },
    {
      title: 'Active Contracts',
      value: activeContracts.length,
      icon: CheckCircle,
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-50 to-green-100',
      onClick: () => navigateTo('contracts'),
    },
    {
      title: 'Pending',
      value: pendingContracts.length,
      icon: Clock,
      color: 'from-yellow-500 to-yellow-600',
      bgColor: 'from-yellow-50 to-yellow-100',
      onClick: () => navigateTo('contracts'),
    },
    {
      title: 'Completed',
      value: completedContracts.length,
      icon: FileText,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100',
      onClick: () => navigateTo('contracts'),
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
      case 'upcoming':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
      case 'expired':
        return 'bg-blue-100 text-blue-800';
      case 'terminated':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'active':
        return 'ACTIVE';
      case 'pending':
        return 'PENDING';
      case 'upcoming':
        return 'UPCOMING';
      case 'completed':
        return 'COMPLETED';
      case 'expired':
        return 'EXPIRED';
      case 'terminated':
        return 'TERMINATED';
      default:
        return status?.toUpperCase() || 'UNKNOWN';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading contracts...</p>
          <p className="text-sm text-gray-400 mt-2">User ID: {currentUser?.id}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Display */}
      {error && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="w-5 h-5" />
              API Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-yellow-800 space-y-2">
              <p><strong>Error:</strong> {error}</p>
              <Button onClick={loadContracts} variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Debug Info */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <AlertCircle className="w-5 h-5" />
            Debug Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-blue-800 space-y-2">
            <p><strong>Relationship Manager ID:</strong> {currentUser?.id}</p>
            <p><strong>Contracts Found:</strong> {managedContracts.length}</p>
            <p><strong>API Endpoint Called:</strong> /api/contracts/my-contracts?user_id={currentUser?.id}&user_type=relationship_manager</p>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card
              key={index}
              className="border-none shadow-lg hover:shadow-xl transition-all cursor-pointer group"
              onClick={stat.onClick}
            >
              <CardContent className="pt-6">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-7 h-7 text-purple-600" />
                </div>
                <p className="text-gray-600 text-sm mb-1">{stat.title}</p>
                <p className="text-4xl font-semibold">{stat.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Active Contracts */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Active Contracts</CardTitle>
            <button
              onClick={() => navigateTo('contracts')}
              className="text-sm text-purple-600 hover:text-purple-700 font-medium"
            >
              View All
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {activeContracts.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No active contracts</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeContracts.slice(0, 5).map((contract) => (
                <div
                  key={contract.id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigateTo('contract-detail', { contract })}
                >
                  <div className="flex-1">
                    <p className="font-medium mb-1">{contract.propertyAddress}</p>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <span> {contract.tenantName}</span>
                      <span>•</span>
                      <span>Landlord: {contract.landlordName}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      ₹{contract.rentAmount?.toLocaleString()}/month
                    </p>
                  </div>
                  <Badge className={getStatusColor(contract.status)}>
                    {getStatusDisplay(contract.status)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Contracts */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle>All Managed Contracts ({managedContracts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {managedContracts.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No contracts assigned to you</p>
              <div className="mt-4 p-4 bg-gray-100 rounded-lg text-left max-w-md mx-auto">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Possible reasons:</strong>
                </p>
                <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                  <li>No landlords are assigned to Manager ID {currentUser?.id}</li>
                  <li>Your landlords don't have any rental contracts</li>
                  <li>The contracts might be assigned to different relationship managers</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {managedContracts.map((contract) => (
                <div
                  key={contract.id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigateTo('contract-detail', { contract })}
                >
                  <div className="flex-1">
                    <p className="font-medium mb-1">Contract {contract.id}</p>
                    <p className="text-sm text-gray-600 mb-2">{contract.propertyAddress}</p>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <span>Tenant: {contract.tenantName}</span>
                      <span>•</span>
                      <span>Landlord: {contract.landlordName}</span>
                      <span>•</span>
                      <span>Rent: ₹{contract.rentAmount?.toLocaleString()}/month</span>
                    </div>
                  </div>
                  <Badge className={getStatusColor(contract.status)}>
                    {getStatusDisplay(contract.status)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}