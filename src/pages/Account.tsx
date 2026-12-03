
import { useAuth } from "@/contexts/AuthContext";
import { useSupply } from "@/contexts/SupplyContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Icons } from "@/components/icons";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Download, ShieldCheck } from "lucide-react";

export default function Account() {
  const { user, deleteAccount, isAuthenticated } = useAuth();
  const { isSyncing, foodItems, kitItems, preparednessData } = useSupply();
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    navigate("/login");
    return null;
  }

  const handleDeleteRequest = () => {
    setShowDeleteConfirm(true);
    setConfirmText("");
  };
  
  const handleDeleteConfirm = async () => {
    setIsSubmitting(true);
    const deleted = await deleteAccount();
    setIsSubmitting(false);
    if (deleted) navigate("/");
  };

  // Determine if delete button should be enabled
  const isDeleteEnabled = confirmText.toLowerCase() === "delete my account";

  const handleExport = () => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      formatVersion: 1,
      account: {
        name: user.name,
        email: user.email,
      },
      foodItems,
      kitItems,
      preparednessData,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `reliancehq-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Increased top padding from pt-20 to pt-28 for more space */}
      <div className="bg-gray-50 border-b border-gray-200 pt-28 pb-12">
        <div className="container">
          <h1 className="text-4xl font-bold text-center mb-4">Account Settings</h1>
          <p className="text-center text-gray-600 max-w-3xl mx-auto">
            Manage your personal information and account preferences to ensure your preparedness data is secure.
          </p>
          
          {isSyncing && (
            <div className="flex items-center justify-center mt-4 text-amber-600">
              <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
              <span>Syncing your data...</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="container py-12 flex-grow">
        <div className="max-w-2xl mx-auto">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                View and manage your personal account details
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={user.name} disabled />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user.email} disabled />
              </div>
              
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                This account uses Google sign-in. RelianceHQ does not store a password for you.
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8 border-sky-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-sky-700" />
                Data controls
              </CardTitle>
              <CardDescription>
                Download a portable copy and understand what RelianceHQ retains.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-600">
                Your export includes household supplies, pathway assessments, private goals,
                course-interest preferences, maintenance tasks, and family-plan fields. It does
                not include your Google password.
              </p>
              <Button type="button" variant="outline" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                Download my data
              </Button>
              <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                Account data is retained while your account remains active. Deleting the account
                requests permanent deletion of its RelianceHQ data. Formal ward pilots must define
                shorter retention periods for participation and reporting data before real
                administration is enabled.
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-destructive/20 bg-destructive/5">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>
                Actions in this area can lead to permanent data loss
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="flex flex-col space-y-3">
                <h3 className="font-medium">Delete Account</h3>
                <p className="text-sm text-muted-foreground">
                  Permanently delete your account and all associated data including your 72-hour kit inventory,
                  food storage plans, private goals, course interests, and preparation reports.
                </p>
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteRequest}
                  className="w-full sm:w-auto mt-2"
                >
                  <Icons.trash className="mr-2 h-4 w-4" />
                  Delete my account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
      
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-4">
              <p>
                This action <strong>cannot be undone</strong>. This will permanently delete your 
                account and all associated data including your 72-hour kit inventory,
                food storage plans, private goals, course interests, and preparation reports.
              </p>
              
              <div className="space-y-2 border-t border-b py-4">
                <Label htmlFor="confirm" className="text-sm font-medium">
                  To confirm, type "delete my account" in the field below
                </Label>
                <Input 
                  id="confirm" 
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="delete my account"
                  className="w-full"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={!isDeleteEnabled || isSubmitting}
              className="bg-destructive text-destructive-foreground"
            >
              {isSubmitting ? (
                <>
                  <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Account"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
