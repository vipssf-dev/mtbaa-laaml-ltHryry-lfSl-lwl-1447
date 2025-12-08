import { useState } from "react";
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
  BookOpen
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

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

// Real Data from Excel
const REPORT_DATA = {
  school: "مدرسة الرياض الابتدائية",
  department: "دراسات إسلامية",
  year: "1447 هـ",
  date: "28/5/1447",
  term: "الثاني",
  subject: "دراسات إسلامية",
  teachers: [
    {
      id: 1,
      name: "ياسر عبدالرحمن صالح الفايز",
      students: [
        { id: 1, name: "طلال محمد المطيري", class: "سادس 1", type: "الكتاب", count: "مناسب", accuracy: "ممتاز", followUp: "ممتاز", reinforcement: "ممتاز" },
        { id: 2, name: "جواد تركي", class: "سادس 2", type: "الكتاب", count: "مناسب", accuracy: "ممتاز", followUp: "ممتاز", reinforcement: "ممتاز" },
        { id: 3, name: "ابراهيم فيصل أبو شليبي", class: "سادس 3", type: "الكتاب", count: "مناسب", accuracy: "ممتاز", followUp: "ممتاز", reinforcement: "ممتاز" },
        { id: 4, name: "عبدالرحمن بريمه", class: "رابع 4", type: "الكتاب", count: "مناسب", accuracy: "ممتاز", followUp: "ممتاز", reinforcement: "ممتاز" }
      ],
      portfolio: {
        worksheets: "ممتاز",
        tests: "ممتاز",
        projects: "ممتاز",
        performanceTasks: "لا يوجد"
      }
    },
    {
      id: 2,
      name: "نشمي بجاد مسعد الحربي",
      students: [
        { id: 1, name: "يوسف يعقوب حمدي", class: "خامس 1", type: "الكتاب", count: "مناسب", accuracy: "ممتاز", followUp: "ممتاز", reinforcement: "ممتاز" },
        { id: 2, name: "فيصل عبدالهادي المري", class: "خامس 2", type: "الكتاب", count: "مناسب", accuracy: "ممتاز", followUp: "ممتاز", reinforcement: "ممتاز" },
        { id: 3, name: "سعد أحمد الماضي", class: "خامس 3", type: "الكتاب", count: "مناسب", accuracy: "ممتاز", followUp: "ممتاز", reinforcement: "ممتاز" },
        { id: 4, name: "زياد سعود الزهراني", class: "خامس 3", type: "الكتاب", count: "مناسب", accuracy: "ممتاز", followUp: "ممتاز", reinforcement: "ممتاز" }
      ],
      portfolio: {
        worksheets: "لا يوجد",
        tests: "ممتاز",
        projects: "لا يوجد",
        performanceTasks: "لا يوجد"
      }
    }
  ]
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("all");

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans" dir="rtl">
      
      {/* Top Navigation */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900 leading-tight">نظام متابعة الأعمال الكتابية</h1>
            <p className="text-xs text-gray-500">{REPORT_DATA.school}</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-2 px-4 py-1.5 bg-gray-50 rounded-full border border-gray-100">
            <CalendarIcon className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">التاريخ: {REPORT_DATA.date}</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-1.5 bg-gray-50 rounded-full border border-gray-100">
            <GraduationCap className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">العام: {REPORT_DATA.year}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-gray-500">
            <Bell className="w-5 h-5" />
          </Button>
          <div className="w-px h-6 bg-gray-200 mx-1"></div>
          <Button variant="ghost" size="sm" className="gap-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xs">
              م
            </div>
            <span className="hidden md:inline font-medium">مشرف المادة</span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Header Controls */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">تقرير متابعة الأعمال الكتابية</h2>
              <div className="flex gap-2 text-sm text-gray-500">
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md">الفصل {REPORT_DATA.term}</span>
                <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-md">{REPORT_DATA.subject}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2 bg-white">
                <Printer className="w-4 h-4" />
                طباعة التقرير
              </Button>
              <Button className="gap-2">
                <Download className="w-4 h-4" />
                تصدير PDF
              </Button>
            </div>
          </div>

          <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
            <TabsList className="bg-white p-1 border border-gray-200 rounded-xl mb-6">
              <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-primary/10 data-[state=active]:text-primary">الكل</TabsTrigger>
              {REPORT_DATA.teachers.map(teacher => (
                <TabsTrigger key={teacher.id} value={`teacher-${teacher.id}`} className="rounded-lg data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
                  {teacher.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* All Teachers View */}
            <TabsContent value="all" className="space-y-8 mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {REPORT_DATA.teachers.map((teacher) => (
                  <TeacherReportCard key={teacher.id} teacher={teacher} />
                ))}
              </div>
            </TabsContent>

            {/* Individual Teacher Views */}
            {REPORT_DATA.teachers.map((teacher) => (
              <TabsContent key={teacher.id} value={`teacher-${teacher.id}`} className="mt-0">
                <div className="max-w-4xl mx-auto">
                  <TeacherReportCard teacher={teacher} detailed />
                </div>
              </TabsContent>
            ))}
          </Tabs>

        </div>
      </main>
    </div>
  );
}

function TeacherReportCard({ teacher, detailed = false }: { teacher: any, detailed?: boolean }) {
  return (
    <Card className="border-none shadow-md overflow-hidden flex flex-col h-full">
      <div className="bg-primary/5 border-b border-primary/10 p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary shadow-sm border border-primary/10">
            <User className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">المعلم</p>
            <h3 className="text-lg font-bold text-gray-900">{teacher.name}</h3>
          </div>
        </div>
        <Badge variant="outline" className="bg-white border-primary/20 text-primary">
          {teacher.students.length} طلاب
        </Badge>
      </div>
      
      <CardContent className="p-0 flex-1 flex flex-col">
        {/* Students Table */}
        <div className="overflow-x-auto flex-1">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="text-right font-bold w-[50px]">م</TableHead>
                <TableHead className="text-right font-bold min-w-[140px]">اسم الطالب</TableHead>
                <TableHead className="text-right font-bold">الفصل</TableHead>
                <TableHead className="text-center font-bold">نوع العينة</TableHead>
                <TableHead className="text-center font-bold">عدد الأعمال</TableHead>
                <TableHead className="text-center font-bold">دقة التصويب</TableHead>
                <TableHead className="text-center font-bold">المتابعة</TableHead>
                <TableHead className="text-center font-bold">التعزيز</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teacher.students.map((student: any) => (
                <TableRow key={student.id} className="hover:bg-gray-50/50">
                  <TableCell className="font-medium text-gray-500">{student.id}</TableCell>
                  <TableCell className="font-semibold text-gray-900">{student.name}</TableCell>
                  <TableCell>{student.class}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary" className="font-normal bg-gray-100 text-gray-700 hover:bg-gray-200">{student.type}</Badge>
                  </TableCell>
                  <TableCell className="text-center text-sm">{student.count}</TableCell>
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

        {/* Portfolio Summary Section */}
        <div className="bg-gray-50 p-6 border-t border-gray-100">
          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            ملف إنجاز الطالب
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <PortfolioItem label="أوراق العمل" value={teacher.portfolio.worksheets} />
            <PortfolioItem label="الاختبارات" value={teacher.portfolio.tests} />
            <PortfolioItem label="المشاريع" value={teacher.portfolio.projects} />
            <PortfolioItem label="المهام الأدائية" value={teacher.portfolio.performanceTasks} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PortfolioItem({ label, value }: { label: string, value: string }) {
  const isPositive = value === "ممتاز" || value === "جيد";
  const isNegative = value === "لا يوجد" || value === "ضعيف";
  
  return (
    <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <span className={`font-bold ${isPositive ? 'text-emerald-600' : isNegative ? 'text-red-500' : 'text-gray-900'}`}>
          {value}
        </span>
        {isPositive && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  let colorClass = "bg-gray-100 text-gray-700";
  
  if (status === "ممتاز") colorClass = "bg-emerald-50 text-emerald-700 border border-emerald-100";
  if (status === "جيد جدًا") colorClass = "bg-blue-50 text-blue-700 border border-blue-100";
  if (status === "جيد") colorClass = "bg-amber-50 text-amber-700 border border-amber-100";
  if (status === "ضعيف" || status === "لا يوجد") colorClass = "bg-red-50 text-red-700 border border-red-100";

  return (
    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {status}
    </span>
  );
}
