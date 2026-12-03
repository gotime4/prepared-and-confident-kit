import { useState, useMemo } from 'react';
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSupply } from "@/contexts/SupplyContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, LockKeyhole, Target } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SELF_RELIANCE_PATHWAYS } from "@/data/selfRelianceData";

const PrepReport = () => {
  const { 
    foodItems, 
    kitItems, 
    calculateProgress, 
    getPriorities, 
    getOverallScore, 
    getCompletedCount,
    preparednessData,
  } = useSupply();
  
  const [isGenerating, setIsGenerating] = useState(false);
  
  const foodProgress = calculateProgress(foodItems);
  const kitProgress = calculateProgress(kitItems);
  const overallScore = getOverallScore();

  const priorityItems = getPriorities();
  const completionCounts = getCompletedCount();
  const allItems = useMemo(() => [...foodItems, ...kitItems], [foodItems, kitItems]);
  const pathwaySummary = SELF_RELIANCE_PATHWAYS.map(pathway => ({
    title: pathway.shortTitle,
    confidence: preparednessData.pathwayAssessments[pathway.id].confidence,
    isPriority: preparednessData.pathwayAssessments[pathway.id].isPriority,
  }));
  const reviewedPathways = pathwaySummary.filter(pathway => pathway.confidence > 0).length;
  const activeGoals = preparednessData.selfRelianceGoals.filter(goal => !goal.completed);
  
  const handleDownloadReport = () => {
    setIsGenerating(true);
    
    // Small delay to allow UI to update with "Generating..." state
    setTimeout(async () => {
      try {
        const { generatePDF } = await import("@/utils/reportGenerator");
        generatePDF({
          foodProgress,
          kitProgress,
          overallScore,
          priorityItems,
          completedCounts: completionCounts,
          allItems,
          pathwaySummary,
          activeGoals: activeGoals.map(goal => ({
            pathway: SELF_RELIANCE_PATHWAYS.find(pathway => pathway.id === goal.pathwayId)?.shortTitle || "Other",
            title: goal.title,
            nextAction: goal.nextAction,
            dueDate: goal.dueDate,
          })),
        });
      } catch (error) {
        console.error("Error generating PDF:", error);
      } finally {
        setIsGenerating(false);
      }
    }, 100);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Added pt-24 to push content below the navbar */}
      <div className="flex-1 container mx-auto px-4 py-8 pt-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-2 text-center">Private household report</h1>
          <p className="mx-auto mb-8 max-w-2xl text-center text-sm text-slate-600">
            This report combines supply readiness with your private pathway and goal summary.
            It is not sent to ward or stake leaders.
          </p>
          
          {/* Overall Score Card */}
          <Card className="mb-8">
            <CardHeader className="pb-2">
              <CardTitle>Overall Preparedness Score</CardTitle>
              <CardDescription>Your family's current level of preparedness</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center p-6">
                <div className="w-48 h-48 rounded-full bg-muted flex items-center justify-center border-8 border-primary relative">
                  <span className="text-4xl font-bold">{overallScore}%</span>
                </div>
              </div>
              <Progress value={overallScore} className="h-2 mt-2 bg-gray-200 [&>div]:bg-sky-500" />
            </CardContent>
          </Card>

          <Card className="mb-8 border-sky-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-sky-700" />
                Self-reliance actions
              </CardTitle>
              <CardDescription>
                {reviewedPathways} of 8 pathways reviewed · {activeGoals.length} active private {activeGoals.length === 1 ? "goal" : "goals"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {pathwaySummary.map(pathway => (
                  <div key={pathway.title} className="rounded-lg bg-slate-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900">{pathway.title}</p>
                      {pathway.isPriority && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                          Priority
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-600">
                      {pathway.confidence === 0 ? "Not reviewed" : `Confidence ${pathway.confidence} of 4`}
                    </p>
                  </div>
                ))}
              </div>
              {activeGoals.length > 0 && (
                <div className="mt-5 space-y-3">
                  {activeGoals.map(goal => (
                    <div key={goal.id} className="rounded-lg border p-3 text-sm">
                      <p className="font-semibold text-slate-950">{goal.title}</p>
                      <p className="mt-1 text-slate-600">Next: {goal.nextAction}</p>
                      {goal.dueDate && <p className="mt-1 text-xs text-slate-500">Due {goal.dueDate}</p>}
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-5 flex flex-col gap-3 rounded-lg bg-sky-50 p-4 text-sm text-sky-950 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-start gap-2">
                  <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
                  Assessments and goals remain private unless you choose to share this downloaded report.
                </span>
                <Button asChild variant="outline" className="shrink-0">
                  <Link to="/pathways">Review pathways</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Category Progress */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Category Progress</CardTitle>
              <CardDescription>Breakdown of preparedness by category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">72-Hour Emergency Kit</span>
                    <span className="text-sm font-medium">{kitProgress}%</span>
                  </div>
                  <Progress value={kitProgress} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Food Storage</span>
                    <span className="text-sm font-medium">{foodProgress}%</span>
                  </div>
                  <Progress value={foodProgress} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Priority Items */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Priority Items</CardTitle>
              <CardDescription>Focus on these items to improve your score</CardDescription>
            </CardHeader>
            <CardContent>
              {priorityItems.length > 0 ? (
                <div className="overflow-x-auto">
                <Table className="min-w-[620px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Current</TableHead>
                      <TableHead>Needed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {priorityItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>{item.currentAmount} {item.unit}</TableCell>
                        <TableCell>{item.recommendedAmount} {item.unit}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
              ) : (
                <p className="text-center py-4 text-muted-foreground">
                  No priority items found. Great job!
                </p>
              )}
            </CardContent>
          </Card>
          
          {/* Completion Status */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Completion Status</CardTitle>
              <CardDescription>Overview of your preparedness items</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 text-center sm:grid-cols-3">
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{completionCounts.complete}</p>
                  <p className="text-sm text-green-800">Complete</p>
                </div>
                <div className="bg-amber-50 p-4 rounded-lg">
                  <p className="text-2xl font-bold text-amber-600">{completionCounts.inProgress}</p>
                  <p className="text-sm text-amber-800">In Progress</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-2xl font-bold text-gray-600">{completionCounts.notStarted}</p>
                  <p className="text-sm text-gray-800">Not Started</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Generate Report Button */}
          <div className="flex justify-center">
            <Button 
              size="lg" 
              onClick={handleDownloadReport}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>Generating...</>
              ) : (
                <>
                  <FileText className="mr-2 h-5 w-5" />
                  Download private PDF
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default PrepReport;
