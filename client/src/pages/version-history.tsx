import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { fetchVersionHistory, revertToVersion, type VersionHistory } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { ArrowRight, History, RotateCcw, User, Calendar, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

function getActionColor(action: string): string {
  switch (action) {
    case "create":
      return "bg-green-100 text-green-800";
    case "update":
      return "bg-blue-100 text-blue-800";
    case "delete":
      return "bg-red-100 text-red-800";
    case "revert":
      return "bg-purple-100 text-purple-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

function getActionLabel(action: string): string {
  switch (action) {
    case "create":
      return "إضافة";
    case "update":
      return "تعديل";
    case "delete":
      return "حذف";
    case "revert":
      return "استعادة";
    default:
      return action;
  }
}

function getEntityTypeLabel(entityType: string): string {
  switch (entityType) {
    case "student":
      return "طالب";
    case "teacher":
      return "معلم";
    case "sheet":
      return "مادة";
    default:
      return entityType;
  }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function VersionHistoryPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [selectedVersion, setSelectedVersion] = useState<VersionHistory | null>(null);
  const [showRevertDialog, setShowRevertDialog] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["version-history"],
    queryFn: () => fetchVersionHistory(100),
  });

  const revertMutation = useMutation({
    mutationFn: (versionId: number) => revertToVersion(versionId),
    onSuccess: () => {
      toast.success("تم استعادة الإصدار بنجاح");
      queryClient.invalidateQueries({ queryKey: ["version-history"] });
      queryClient.invalidateQueries({ queryKey: ["sheets"] });
      setShowRevertDialog(false);
      setSelectedVersion(null);
    },
    onError: () => {
      toast.error("فشل في استعادة الإصدار");
    },
  });

  const handleRevert = (version: VersionHistory) => {
    setSelectedVersion(version);
    setShowRevertDialog(true);
  };

  const confirmRevert = () => {
    if (selectedVersion) {
      revertMutation.mutate(selectedVersion.id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="mr-2 text-gray-600">جاري تحميل السجل...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <p className="text-red-500">حدث خطأ في تحميل السجل</p>
      </div>
    );
  }

  const versions = data?.versions || [];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <header className="bg-gradient-to-l from-teal-600 to-teal-500 text-white py-4 px-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <History className="w-8 h-8" />
            <h1 className="text-2xl font-bold">سجل التغييرات</h1>
          </div>
          <Button
            variant="outline"
            className="bg-white/10 border-white/30 text-white hover:bg-white/20"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowRight className="w-4 h-4 ml-2" />
            العودة للوحة التحكم
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto py-8 px-4">
        {versions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <History className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">لا توجد تغييرات مسجلة بعد</p>
            </CardContent>
          </Card>
        ) : (
          <ScrollArea className="h-[calc(100vh-200px)]">
            <div className="space-y-4">
              {versions.map((version) => (
                <Card key={version.id} className="hover:shadow-md transition-shadow" data-testid={`version-card-${version.id}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge className={getActionColor(version.action)}>
                          {getActionLabel(version.action)}
                        </Badge>
                        <Badge variant="outline">
                          {getEntityTypeLabel(version.entityType)}
                        </Badge>
                      </div>
                      {version.action !== "revert" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevert(version)}
                          className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                          data-testid={`button-revert-${version.id}`}
                        >
                          <RotateCcw className="w-4 h-4 ml-1" />
                          استعادة
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {version.description && (
                        <div className="flex items-center gap-2 text-gray-700">
                          <FileText className="w-4 h-4 text-gray-400" />
                          <span>{version.description}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>{version.changedBy}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(version.changedAt)}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        )}
      </main>

      <AlertDialog open={showRevertDialog} onOpenChange={setShowRevertDialog}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد الاستعادة</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من استعادة هذا الإصدار؟ سيتم التراجع عن التغييرات التي تمت.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRevert}
              className="bg-purple-600 hover:bg-purple-700"
              disabled={revertMutation.isPending}
            >
              {revertMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : (
                <RotateCcw className="w-4 h-4 ml-2" />
              )}
              استعادة
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
