import { useState, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  CheckCircle2, 
  FileText, 
  LayoutDashboard, 
  Search,
  Calendar as CalendarIcon,
  ChevronDown,
  Bell,
  Printer,
  Download,
  User,
  GraduationCap,
  BookOpen,
  School,
  ArrowRight,
  Plus,
  Loader2,
  LogOut,
  History
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import * as XLSX from "xlsx";
import * as api from "@/lib/api";
import { AuthError } from "@/lib/api";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [activeSheetName, setActiveSheetName] = useState<string>("");
  const [activeSemester, setActiveSemester] = useState<string>("1");

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      await fetch("/api/logout", { 
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      localStorage.removeItem("auth_token");
      queryClient.clear();
      setLocation("/login");
    } catch (error) {
      localStorage.removeItem("auth_token");
      toast.error("حدث خطأ أثناء تسجيل الخروج");
    }
  };
  const [activeTeacherName, setActiveTeacherName] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newEntry, setNewEntry] = useState<Partial<api.Student>>({
    name: "",
    class: "",
    type: "",
    count: "",
    accuracy: "",
    followUp: "",
    reinforcement: ""
  });
  const [selectedTeacherForEntry, setSelectedTeacherForEntry] = useState<string>("");

  // Fetch data from API based on active semester
  const { data: reportData, isLoading } = useQuery({
    queryKey: ["sheets", activeSemester],
    queryFn: () => api.fetchSheets(activeSemester),
  });

  // Reset active sheet when semester changes
  useEffect(() => {
    setActiveSheetName("");
    setActiveTeacherName("all");
  }, [activeSemester]);

  // Set active sheet on first load / semester change
  useEffect(() => {
    if (reportData && reportData.sheets.length > 0 && !activeSheetName) {
      setActiveSheetName(reportData.sheets[0].name);
    }
  }, [reportData, activeSheetName]);

  const handleAuthError = (error: unknown) => {
    if (error instanceof AuthError) {
      toast.error("انتهت صلاحية الجلسة، سيتم توجيهك لتسجيل الدخول");
      setTimeout(() => {
        queryClient.clear();
        setLocation("/login");
      }, 1500);
      return true;
    }
    return false;
  };

  // Create student mutation
  const createStudentMutation = useMutation({
    mutationFn: api.createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sheets", activeSemester] });
      toast.success("تمت إضافة المتابعة بنجاح");
      setIsDialogOpen(false);
      setNewEntry({
        name: "",
        class: "",
        type: "",
        count: "",
        accuracy: "",
        followUp: "",
        reinforcement: ""
      });
      setSelectedTeacherForEntry("");
    },
    onError: (error) => {
      if (!handleAuthError(error)) {
        toast.error("حدث خطأ أثناء إضافة المتابعة، تأكد من ملء جميع الحقول");
      }
    },
  });

  const currentSheet = useMemo(() => 
    reportData?.sheets.find(s => s.name === activeSheetName), 
    [activeSheetName, reportData]
  );

  const filteredTeachers = useMemo(() => {
    if (!currentSheet?.teachers) return [];
    if (activeTeacherName === "all") return currentSheet.teachers;
    return currentSheet.teachers.filter(t => t.name === activeTeacherName);
  }, [currentSheet, activeTeacherName]);

  const handleSheetChange = (sheetName: string) => {
    setActiveSheetName(sheetName);
    setActiveTeacherName("all");
  };

  const handleSemesterSwitch = (sem: string) => {
    setActiveSemester(sem);
  };

  const handleSaveEntry = () => {
    if (!selectedTeacherForEntry || !newEntry.name) return;

    createStudentMutation.mutate({
      name: newEntry.name,
      class: newEntry.class || "",
      type: newEntry.type || "",
      count: newEntry.count || "",
      accuracy: newEntry.accuracy || "",
      followUp: newEntry.followUp || "",
      reinforcement: newEntry.reinforcement || "",
      teacherId: parseInt(selectedTeacherForEntry),
    });
  };

  const handleExport = () => {
    if (!currentSheet || !currentSheet.teachers) return;

    const wb = XLSX.utils.book_new();
    const exportData: any[] = [];
    
    exportData.push(["المعلم", "اسم الطالب", "الفصل", "نوع العينة", "عدد الأعمال", "دقة التصويب", "متابعة التصحيح", "التعزيز"]);

    currentSheet.teachers.forEach(teacher => {
      teacher.students?.forEach((student: any) => {
        if (student.name) {
          exportData.push([
            teacher.name,
            student.name,
            student.class,
            student.type,
            student.count,
            student.accuracy,
            student.followUp,
            student.reinforcement
          ]);
        }
      });
      exportData.push([]);
    });

    const ws = XLSX.utils.aoa_to_sheet(exportData);
    XLSX.utils.book_append_sheet(wb, ws, currentSheet.name);
    XLSX.writeFile(wb, `تقرير_متابعة_${currentSheet.name}_الفصل${activeSemester}_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  const semesterLabel = activeSemester === "1" ? "الفصل الدراسي الأول" : "الفصل الدراسي الثاني";

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans items-center justify-center" dir="rtl">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="mt-4 text-gray-600">جاري تحميل البيانات...</p>
      </div>
    );
  }

  // Show error state if no data
  if (!reportData || !reportData.sheets || reportData.sheets.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans items-center justify-center" dir="rtl">
        <p className="text-gray-600">لا توجد بيانات لعرضها</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans" dir="rtl">
      
      {/* Print Only Header */}
      <div className="print-only-header hidden">
        <div className="text-right">
          <h1 className="text-2xl font-bold text-black">تقرير متابعة الأعمال الكتابية</h1>
          <p className="text-sm text-gray-600">{semesterLabel} 1447 هـ</p>
        </div>
        <div className="text-left">
          <p className="text-sm font-bold">مدرسة الرياض الابتدائية</p>
          <p className="text-xs text-gray-500">تاريخ التقرير: {format(new Date(), 'yyyy/MM/dd')}</p>
        </div>
      </div>

      {/* Top Navigation - Hidden in Print */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="font-bold text-gray-900 leading-tight">متابعة الأعمال الكتابية</h1>
            <p className="text-xs text-gray-500">مدرسة الرياض الابتدائية</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 px-4 py-1.5 bg-gray-50 rounded-full border border-gray-100">
            <GraduationCap className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">العام: 1447 هـ</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-gray-500">
            <Bell className="w-5 h-5" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 text-purple-600 border-purple-200 hover:bg-purple-50 hover:text-purple-700"
            onClick={() => setLocation("/history")}
            data-testid="button-history"
          >
            <History className="w-4 h-4" />
            سجل التغييرات
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" />
            خروج
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Header Controls - Hidden in Print */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">التقارير التفصيلية</h2>
              <p className="text-sm text-gray-500">عرض متابعة الأعمال لجميع التخصصات والمعلمين</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2 bg-white" onClick={handlePrint}>
                <Printer className="w-4 h-4" />
                طباعة
              </Button>
              <Button className="gap-2" onClick={handleExport}>
                <Download className="w-4 h-4" />
                تصدير Excel
              </Button>
            </div>
          </div>

          {/* Semester Switcher - Hidden in Print */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-2 flex items-center gap-2 print:hidden w-fit">
            <button
              onClick={() => handleSemesterSwitch("1")}
              data-testid="button-semester-1"
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeSemester === "1"
                  ? "bg-primary text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              الفصل الأول 1447
            </button>
            <button
              onClick={() => handleSemesterSwitch("2")}
              data-testid="button-semester-2"
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeSemester === "2"
                  ? "bg-primary text-white shadow-md"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              الفصل الثاني 1447
            </button>
          </div>

          {/* Department Selector (Tabs) - Hidden in Print */}
          <div className="space-y-4 print:hidden">
             <label className="text-sm font-medium text-gray-700 block">اختر التخصص / القسم:</label>
             <ScrollArea className="w-full whitespace-nowrap pb-2">
                <div className="flex space-x-2 space-x-reverse">
                  {reportData.sheets.map((sheet) => (
                    <button
                      key={sheet.name}
                      onClick={() => handleSheetChange(sheet.name)}
                      className={`
                        px-4 py-2 rounded-xl text-sm font-medium transition-all
                        flex items-center gap-2 border
                        ${activeSheetName === sheet.name 
                          ? 'bg-primary text-white border-primary shadow-md' 
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'}
                      `}
                    >
                      <BookOpen className={`w-4 h-4 ${activeSheetName === sheet.name ? 'text-white/90' : 'text-gray-400'}`} />
                      {sheet.name}
                      <Badge 
                        variant="secondary" 
                        className={`
                          ml-1 text-[10px] h-5 px-1.5
                          ${activeSheetName === sheet.name ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}
                        `}
                      >
                        {sheet.teachers?.length || 0}
                      </Badge>
                    </button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" />
             </ScrollArea>
          </div>

          {/* Teacher Selector & Content */}
          {currentSheet && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* Teacher Filter - Hidden in Print */}
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between gap-4 print:hidden">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-gray-500">
                    <User className="w-5 h-5" />
                    <span className="text-sm font-medium">تصفية حسب المعلم:</span>
                  </div>
                  <Select value={activeTeacherName} onValueChange={setActiveTeacherName}>
                    <SelectTrigger className="w-[280px]">
                      <SelectValue placeholder="اختر المعلم" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">عرض جميع المعلمين ({currentSheet.teachers?.length || 0})</SelectItem>
                      {currentSheet.teachers?.map((teacher) => (
                        <SelectItem key={teacher.name} value={teacher.name}>{teacher.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2 bg-primary text-white hover:bg-primary/90">
                      <Plus className="w-4 h-4" />
                      إضافة متابعة جديدة
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>إضافة متابعة جديدة</DialogTitle>
                      <DialogDescription>
                        إضافة سجل متابعة جديد لطالب في {semesterLabel}.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      {/* Teacher Selection */}
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="teacher" className="text-right">المعلم</Label>
                        <Select 
                          value={selectedTeacherForEntry} 
                          onValueChange={setSelectedTeacherForEntry}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="اختر المعلم لإضافة المتابعة له" />
                          </SelectTrigger>
                          <SelectContent>
                            {currentSheet.teachers?.map((teacher) => (
                              <SelectItem key={teacher.id} value={teacher.id.toString()}>{teacher.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">اسم الطالب</Label>
                        <Input 
                          id="name" 
                          placeholder="الاسم الثلاثي" 
                          className="col-span-3"
                          value={newEntry.name}
                          onChange={(e) => setNewEntry({...newEntry, name: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="class" className="text-right">الفصل</Label>
                        <Input 
                          id="class" 
                          placeholder="مثال: خامس 2" 
                          className="col-span-3"
                          value={newEntry.class}
                          onChange={(e) => setNewEntry({...newEntry, class: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="type" className="text-right">نوع العينة</Label>
                        <Select 
                          value={newEntry.type} 
                          onValueChange={(val) => setNewEntry({...newEntry, type: val})}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="اختر النوع" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="كتاب">كتاب</SelectItem>
                            <SelectItem value="دفتر">دفتر</SelectItem>
                            <SelectItem value="ورقة عمل">ورقة عمل</SelectItem>
                            <SelectItem value="اختبار">اختبار</SelectItem>
                            <SelectItem value="مشروع">مشروع</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="count" className="text-right">عدد الأعمال</Label>
                        <Input 
                          id="count" 
                          placeholder="مثال: 5" 
                          className="col-span-3"
                          value={newEntry.count}
                          onChange={(e) => setNewEntry({...newEntry, count: e.target.value})}
                        />
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="accuracy" className="text-right">دقة التصويب</Label>
                        <Select 
                          value={newEntry.accuracy} 
                          onValueChange={(val) => setNewEntry({...newEntry, accuracy: val})}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="اختر المستوى" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ممتاز">ممتاز</SelectItem>
                            <SelectItem value="جيد جدا">جيد جدا</SelectItem>
                            <SelectItem value="جيد">جيد</SelectItem>
                            <SelectItem value="ضعيف">ضعيف</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="followUp" className="text-right">متابعة التصحيح</Label>
                        <Select 
                          value={newEntry.followUp} 
                          onValueChange={(val) => setNewEntry({...newEntry, followUp: val})}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="اختر المستوى" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ممتاز">ممتاز</SelectItem>
                            <SelectItem value="جيد جدا">جيد جدا</SelectItem>
                            <SelectItem value="جيد">جيد</SelectItem>
                            <SelectItem value="ضعيف">ضعيف</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="reinforcement" className="text-right">التعزيز</Label>
                        <Select 
                          value={newEntry.reinforcement} 
                          onValueChange={(val) => setNewEntry({...newEntry, reinforcement: val})}
                        >
                          <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="اختر المستوى" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ممتاز">ممتاز</SelectItem>
                            <SelectItem value="جيد جدا">جيد جدا</SelectItem>
                            <SelectItem value="جيد">جيد</SelectItem>
                            <SelectItem value="ضعيف">ضعيف</SelectItem>
                            <SelectItem value="لا يوجد">لا يوجد</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleSaveEntry} disabled={!selectedTeacherForEntry || !newEntry.name}>حفظ المتابعة</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Teachers Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 print:block print:gap-0">
                {filteredTeachers.map((teacher, idx) => (
                  <TeacherReportCard key={`${teacher.name}-${idx}`} teacher={teacher} semesterLabel={semesterLabel} />
                ))}
                
                {filteredTeachers.length === 0 && (
                  <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                    لا يوجد بيانات لعرضها
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

function TeacherReportCard({ teacher, semesterLabel }: { teacher: api.Teacher; semesterLabel: string }) {
  const validStudents = teacher.students?.filter((s: any) => s.name && s.name.trim() !== "") || [];

  return (
    <Card className="teacher-card border-none shadow-md overflow-hidden flex flex-col h-full ring-1 ring-black/5">
      <div className="bg-gradient-to-l from-primary/5 to-transparent border-b border-primary/10 p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary shadow-sm ring-2 ring-white">
            <User className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-primary font-bold uppercase tracking-wider mb-0.5">المعلم</p>
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-gray-900 leading-tight">{teacher.name}</h3>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">{semesterLabel}</span>
            </div>
          </div>
        </div>
        <Badge variant="outline" className="bg-white/50 border-primary/20 text-primary backdrop-blur-sm">
          {validStudents.length} طلاب
        </Badge>
      </div>
      
      <CardContent className="p-0 flex-1 flex flex-col">
        {/* Students Table */}
        {validStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center flex-1">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <Plus className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-500">لا توجد متابعات بعد</p>
            <p className="text-xs text-gray-400 mt-1">استخدم زر "إضافة متابعة جديدة" لإدخال البيانات</p>
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <Table>
              <TableHeader className="bg-gray-50/80 backdrop-blur supports-[backdrop-filter]:bg-gray-50/50 sticky top-0 z-10">
                <TableRow className="border-gray-100">
                  <TableHead className="text-right font-bold w-[50px] text-xs uppercase text-gray-500">م</TableHead>
                  <TableHead className="text-right font-bold min-w-[140px] text-xs uppercase text-gray-500">اسم الطالب</TableHead>
                  <TableHead className="text-right font-bold text-xs uppercase text-gray-500">الفصل</TableHead>
                  <TableHead className="text-center font-bold text-xs uppercase text-gray-500">نوع العينة</TableHead>
                  <TableHead className="text-center font-bold text-xs uppercase text-gray-500">العدد</TableHead>
                  <TableHead className="text-center font-bold text-xs uppercase text-gray-500">الدقة</TableHead>
                  <TableHead className="text-center font-bold text-xs uppercase text-gray-500">المتابعة</TableHead>
                  <TableHead className="text-center font-bold text-xs uppercase text-gray-500">التعزيز</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {validStudents.map((student) => (
                  <TableRow key={student.id} className="hover:bg-gray-50/50 border-gray-50">
                    <TableCell className="font-medium text-gray-400 text-xs">{student.id}</TableCell>
                    <TableCell className="font-semibold text-gray-700 text-sm">{student.name}</TableCell>
                    <TableCell className="text-gray-500 text-sm">{student.class}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary" className="font-normal bg-gray-100 text-gray-600 hover:bg-gray-200 text-xs border-none shadow-none">{student.type}</Badge>
                    </TableCell>
                    <TableCell className="text-center text-sm text-gray-600">{student.count}</TableCell>
                    <TableCell className="text-center">
                      <StatusBadge status={student.accuracy} />
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusBadge status={student.followUp} />
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusBadge status={student.reinforcement} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Portfolio Summary Section */}
        {teacher.portfolio && (
          <div className="bg-gray-50/80 p-5 border-t border-gray-100">
            <h4 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              ملف إنجاز الطالب
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <PortfolioItem label="أوراق العمل" value={teacher.portfolio.worksheets} />
              <PortfolioItem label="الاختبارات" value={teacher.portfolio.tests} />
              <PortfolioItem label="المشاريع" value={teacher.portfolio.projects} />
              <PortfolioItem label="المهام الأدائية" value={teacher.portfolio.performanceTasks} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PortfolioItem({ label, value }: { label: string, value: string }) {
  const isPositive = value?.includes("ممتاز") || value?.includes("جيد");
  const isNegative = value?.includes("لا يوجد") || value?.includes("ضعيف");
  
  return (
    <div className="bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm flex items-center justify-between">
      <span className="text-xs text-gray-500">{label}</span>
      <span className={`text-xs font-bold ${isPositive ? 'text-emerald-600' : isNegative ? 'text-red-500' : 'text-gray-400'}`}>
        {value || "-"}
      </span>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (!status) return <span className="text-gray-300">-</span>;

  let colorClass = "bg-gray-100 text-gray-600 border-gray-200";
  
  if (status.includes("ممتاز")) {
    colorClass = "bg-emerald-50 text-emerald-700 border-emerald-100";
  } else if (status.includes("جيد")) {
    colorClass = "bg-amber-50 text-amber-700 border-amber-100";
  } else if (status.includes("ضعيف") || status.includes("لا يوجد")) {
    colorClass = "bg-red-50 text-red-700 border-red-100";
  }

  return (
    <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${colorClass}`}>
      {status}
    </span>
  );
}
