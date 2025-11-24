import { useState, useEffect } from 'react';
import { User, Contract } from '../../App';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { FileText, DollarSign, Calendar, User as UserIcon } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import ApiService from '../../services/apiService';

interface MyContractsProps {
  user: User;
}

export default function MyContracts({ user }: MyContractsProps) {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContracts();
  }, [user]);

  const loadContracts = async () => {
    try {
      setLoading(true);
      if (user) {
        const contractsData = await ApiService.getMyContracts(parseInt(user.id), 'tenant');
        
        // In MyContracts.tsx - update the transformation
        const transformedContracts: Contract[] = contractsData.map((contract: any) => ({
          id: `CON${contract.Contract_ID}`,
          propertyId: contract.Property_ID.toString(),
          propertyAddress: `${contract.Street}, ${contract.Area}, ${contract.Location}`,
          tenantId: contract.TenantID?.toString(),
          tenantName: contract.Tenant_Name || 'Tenant Information Needed',
          landlordId: contract.Landlord_ID.toString(),
          landlordName: contract.Landlord_Name,
          relationshipManagerId: contract.Manager_ID?.toString(),
          relationshipManagerName: contract.Manager_Name || 'No Manager Assigned',
          startDate: contract.Start_Date,
          endDate: contract.End_Date,
          deposit: contract.Deposit_Amount || 0,
          rentAmount: contract.Cost || 0,
          status: contract.status || 'active',
        }));
        
        setContracts(transformedContracts);
      }
    } catch (error) {
      console.error('Failed to load contracts:', error);
      // Fallback to mock data if API fails
      const mockContracts: Contract[] = [
        {
          id: 'CON001',
          propertyId: '3',
          propertyAddress: '2nd Floor, Brigade Road, Central Bangalore',
          tenantId: user.id,
          tenantName: `${user.firstName} ${user.lastName}`,
          landlordId: 'landlord3',
          landlordName: 'Michael Chen',
          relationshipManagerId: 'mgr1',
          relationshipManagerName: 'Emma Thompson',
          startDate: '2024-11-01',
          endDate: '2025-10-31',
          deposit: 36000,
          rentAmount: 18000,
          status: 'active',
        },
      ];
      setContracts(mockContracts);
    } finally {
      setLoading(false);
    }
  };

  const handleMakePayment = async (contractId: string, amount: number) => {
    try {
      await ApiService.makePayment({
        contract_id: parseInt(contractId.replace('CON', '')),
        amount: amount,
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'online'
      });
      // Handle successful payment
      alert('Payment processed successfully!');
    } catch (error) {
      console.error('Payment failed:', error);
      alert('Payment failed. Please try again.');
    }
  };

  if (selectedContract) {
    return (
      <div>
        <Button variant="outline" onClick={() => setSelectedContract(null)} className="mb-4">
          ← Back to Contracts
        </Button>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Contract {selectedContract.id}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">{selectedContract.propertyAddress}</p>
                </div>
                <StatusBadge status={selectedContract.status} type="contract" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Monthly Rent</p>
                  <p className="text-2xl">₹{selectedContract.rentAmount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Security Deposit</p>
                  <p className="text-2xl">₹{selectedContract.deposit.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Start Date</p>
                  <p className="text-lg">
                    {new Date(selectedContract.startDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">End Date</p>
                  <p className="text-lg">
                    {new Date(selectedContract.endDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Landlord Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Name</span>
                  <span>{selectedContract.landlordName}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Relationship Manager</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Name</span>
                  <span>{selectedContract.relationshipManagerName}</span>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-blue-900">
                    Your relationship manager is here to help with any issues or questions regarding
                    your rental agreement.
                  </p>
                </div>
                <Button variant="outline" className="w-full">
                  Contact Manager
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Next Payment Due</span>
                    <span>December 1, 2024</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount</span>
                    <span className="text-xl">₹{selectedContract.rentAmount.toLocaleString()}</span>
                  </div>
                </div>
                <Button 
                  className="w-full"
                  onClick={() => handleMakePayment(selectedContract.id, selectedContract.rentAmount)}
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Make Payment
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading contracts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2>My Contracts</h2>

      <div className="space-y-4">
        {contracts.map((contract) => (
          <Card
            key={contract.id}
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setSelectedContract(contract)}
          >
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Contract {contract.id}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">{contract.propertyAddress}</p>
                </div>
                <StatusBadge status={contract.status} type="contract" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Monthly Rent</p>
                  <p className="text-lg">₹{contract.rentAmount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Landlord</p>
                  <p className="text-sm">{contract.landlordName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Manager</p>
                  <p className="text-sm">{contract.relationshipManagerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Duration</p>
                  <p className="text-sm">
                    {new Date(contract.startDate).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric',
                    })}{' '}
                    -{' '}
                    {new Date(contract.endDate).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {contracts.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No active contracts</p>
              <p className="text-sm text-gray-400 mt-2">
                Apply for properties to get started with rental contracts
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}