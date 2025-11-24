import { useApp } from '../../contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { FileText, MapPin, DollarSign, Calendar, User, Home } from 'lucide-react';

export default function ContractsPage() {
  const { currentUser, contracts } = useApp();

  const userContracts = currentUser?.role === 'tenant'
    ? contracts.filter(c => c.tenantId === currentUser.id)
    : currentUser?.role === 'landlord'
    ? contracts.filter(c => c.landlordId === currentUser.id)
    : currentUser?.role === 'relationshipManager'
    ? contracts.filter(c => c.relationshipManagerId === currentUser.managerId)
    : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'terminated':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          {currentUser?.role === 'relationshipManager' ? 'Managed Contracts' : 'My Contracts'}
        </h1>
        <p className="text-gray-600 mt-1">
          {userContracts.length} {userContracts.length === 1 ? 'contract' : 'contracts'}
        </p>
      </div>

      {userContracts.length === 0 ? (
        <Card className="border-none shadow-lg">
          <CardContent className="py-12 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 text-lg">No contracts yet</p>
            <p className="text-sm text-gray-400 mt-2">
              Active contracts will appear here
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {userContracts.map((contract) => (
            <Card
              key={contract.id}
              className="border-none shadow-lg hover:shadow-xl transition-shadow"
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Home className="w-5 h-5 text-blue-600" />
                      <CardTitle className="text-xl">{contract.propertyAddress}</CardTitle>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      {currentUser?.role !== 'tenant' && (
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>Tenant: {contract.tenantName}</span>
                        </div>
                      )}
                      {currentUser?.role !== 'landlord' && (
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>Landlord: {contract.landlordName}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Badge className={getStatusColor(contract.status)}>
                    {contract.status.toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 text-blue-600 mb-1">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-sm">Monthly Rent</span>
                      </div>
                      <p className="text-xl font-semibold">₹{contract.rentAmount.toLocaleString()}</p>
                    </div>
                    <div className="bg-gradient-to-r from-green-50 to-teal-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 text-green-600 mb-1">
                        <DollarSign className="w-4 h-4" />
                        <span className="text-sm">Deposit</span>
                      </div>
                      <p className="text-xl font-semibold">₹{contract.deposit.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <Calendar className="w-4 h-4" />
                        <span className="text-xs">Start Date</span>
                      </div>
                      <p className="text-sm font-medium">{new Date(contract.startDate).toLocaleDateString()}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 text-gray-600 mb-1">
                        <Calendar className="w-4 h-4" />
                        <span className="text-xs">End Date</span>
                      </div>
                      <p className="text-sm font-medium">{new Date(contract.endDate).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {currentUser?.role === 'relationshipManager' && (
                    <div className="bg-purple-50 border border-purple-200 p-3 rounded-lg">
                      <p className="text-xs text-purple-600 mb-1">Relationship Manager</p>
                      <p className="text-sm font-medium text-purple-900">{contract.relationshipManagerName}</p>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    View Contract Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
