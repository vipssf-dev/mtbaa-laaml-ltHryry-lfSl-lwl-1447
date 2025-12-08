import { useState } from "react";
import { 
  CheckCircle2, 
  Clock, 
  FileText, 
  Filter, 
  LayoutDashboard, 
  MoreHorizontal, 
  Plus, 
  Search,
  AlertCircle,
  FileBarChart,
  Calendar as CalendarIcon,
  ChevronDown,
  Settings,
  Bell
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Mock Data mimicking a clerical work tracking sheet
const MOCK_TASKS = [
  { id: 1, type: "خطاب صادر", subject: "تعميم بخصوص الإجازات السنوية", date: "1447/01/15", status: "completed", priority: "high", assignedTo: "أحمد محمد" },
  { id: 2, type: "خطاب وارد", subject: "طلب صيانة أجهزة الحاسب", date: "1447/01/16", status: "pending", priority: "medium", assignedTo: "خالد العتيبي" },
  { id: 3, type: "تقرير", subject: "التقرير الشهري للأداء", date: "1447/01/20", status: "in-progress", priority: "high", assignedTo: "سارة العمري" },
  { id: 4, type: "معاملة", subject: "تحديث بيانات الموظفين", date: "1447/02/01", status: "pending", priority: "low", assignedTo: "فهد الدوسري" },
  { id: 5, type: "خطاب صادر", subject: "دعوة لحضور الاجتماع الدوري", date: "1447/02/05", status: "completed", priority: "medium", assignedTo: "نورة السالم" },
  { id: 6, type: "أرشفة", subject: "أرشفة ملفات العام الماضي", date: "1447/02/10", status: "in-progress", priority: "low", assignedTo: "محمد القحطاني" },
  { id: 7, type: "خطاب وارد", subject: "استفسار عن الميزانية", date: "1447/02/12", status: "pending", priority: "high", assignedTo: "عبدالله الحربي" },
];

const STATS = [
  { label: "إجمالي المعاملات", value: "152", icon: FileText, color: "text-blue-500", bg: "bg-blue-50" },
  { label: "قيد الإنجاز", value: "45", icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
  { label: "مكتملة", value: "98", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
  { label: "متأخرة", value: "9", icon: AlertCircle, color: "text-red-500", bg: "bg-red-50" },
];

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTasks = MOCK_TASKS.filter(task => 
    task.subject.includes(searchTerm) || task.assignedTo.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col md:flex-row font-sans" dir="rtl">
      
      {/* Sidebar (Simplified) */}
      <aside className="w-full md:w-64 bg-white border-l border-gray-200 hidden md:flex flex-col">
        <div className="p-6 border-b border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900 leading-tight">متابعة الأعمال</h1>
            <p className="text-xs text-gray-500">للعام 1447 هـ</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Button variant="ghost" className="w-full justify-start gap-3 bg-primary/5 text-primary font-semibold hover:bg-primary/10 hover:text-primary">
            <LayoutDashboard className="w-4 h-4" />
            لوحة المعلومات
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900">
            <FileText className="w-4 h-4" />
            الصادر والوارد
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900">
            <FileBarChart className="w-4 h-4" />
            التقارير
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900">
            <CalendarIcon className="w-4 h-4" />
            التقويم
          </Button>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <Card className="bg-gradient-to-br from-primary to-blue-600 border-none shadow-lg text-white">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Clock className="w-4 h-4 text-white" />
                </div>
                <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30 border-none">جديد</Badge>
              </div>
              <p className="text-sm font-medium opacity-90 mb-1">لديك 5 مهام جديدة</p>
              <p className="text-xs opacity-70 mb-3">يرجى مراجعتها قبل نهاية الدوام</p>
              <Button size="sm" variant="secondary" className="w-full text-primary bg-white hover:bg-white/90">عرض المهام</Button>
            </CardContent>
          </Card>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-4 md:hidden">
            <Button variant="ghost" size="icon">
              <LayoutDashboard className="w-5 h-5" />
            </Button>
            <span className="font-bold">متابعة الأعمال</span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-gray-500 text-sm">
            <span>اليوم:</span>
            <span className="font-medium text-gray-900">{format(new Date(), 'EEEE d MMMM yyyy', { locale: arSA })}</span>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="text-gray-500">
              <Search className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-gray-500 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-3 left-3 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </Button>
            <div className="w-px h-6 bg-gray-200 mx-1"></div>
            <Button variant="ghost" size="sm" className="gap-2">
              <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                أ
              </div>
              <span className="hidden md:inline">أحمد المدير</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </Button>
          </div>
        </header>

        <div className="p-6 md:p-8 space-y-8 overflow-y-auto">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {STATS.map((stat, index) => (
              <Card key={index} className="border-none shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                  </div>
                  <div className={`w-12 h-12 rounded-full ${stat.bg} flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main Table Section */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">سجل المعاملات والمهام</h2>
                <p className="text-sm text-gray-500">عرض ومتابعة كافة الأعمال الكتابية للفترة الحالية</p>
              </div>
              
              <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input 
                    placeholder="بحث في المعاملات..." 
                    className="pr-9 bg-white"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" className="gap-2 bg-white">
                  <Filter className="w-4 h-4" />
                  تصفية
                </Button>
                <Button className="gap-2 shadow-lg shadow-blue-500/20">
                  <Plus className="w-4 h-4" />
                  إضافة معاملة
                </Button>
              </div>
            </div>

            <Card className="border-none shadow-sm overflow-hidden">
              <Table>
                <TableHeader className="bg-gray-50/50">
                  <TableRow>
                    <TableHead className="w-[80px] text-right font-bold text-gray-700">م</TableHead>
                    <TableHead className="text-right font-bold text-gray-700">الموضوع</TableHead>
                    <TableHead className="text-right font-bold text-gray-700">نوع المعاملة</TableHead>
                    <TableHead className="text-right font-bold text-gray-700">المكلف بالمتابعة</TableHead>
                    <TableHead className="text-right font-bold text-gray-700">التاريخ</TableHead>
                    <TableHead className="text-right font-bold text-gray-700">الأولوية</TableHead>
                    <TableHead className="text-right font-bold text-gray-700">الحالة</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTasks.map((task) => (
                    <TableRow key={task.id} className="hover:bg-gray-50/50 transition-colors">
                      <TableCell className="font-medium text-gray-500">#{task.id}</TableCell>
                      <TableCell>
                        <span className="font-semibold text-gray-900 block">{task.subject}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-white font-normal">{task.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
                            {task.assignedTo.charAt(0)}
                          </div>
                          <span className="text-sm text-gray-700">{task.assignedTo}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-600 dir-ltr text-right">{task.date}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                          ${task.priority === 'high' ? 'bg-red-50 text-red-700' : 
                            task.priority === 'medium' ? 'bg-amber-50 text-amber-700' : 
                            'bg-blue-50 text-blue-700'}`}>
                          {task.priority === 'high' ? 'عالية' : task.priority === 'medium' ? 'متوسطة' : 'عادية'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {task.status === 'completed' && (
                          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none shadow-none">مكتملة</Badge>
                        )}
                        {task.status === 'pending' && (
                          <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-none shadow-none">قيد الانتظار</Badge>
                        )}
                        {task.status === 'in-progress' && (
                          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none shadow-none">جاري العمل</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4 text-gray-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>إجراءات</DropdownMenuLabel>
                            <DropdownMenuItem>عرض التفاصيل</DropdownMenuItem>
                            <DropdownMenuItem>تعديل</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600">حذف</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>

        </div>
      </main>
    </div>
  );
}
