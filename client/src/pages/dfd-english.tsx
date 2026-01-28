export default function DFDEnglish() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Data Flow Diagram</h1>
          <h2 className="text-xl text-gray-600">Written Work Tracking System</h2>
          <p className="text-sm text-gray-500 mt-2">Al-Riyadh Elementary School - 1447 H</p>
        </div>

        <div className="border-2 border-gray-300 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-bold text-center mb-6 text-blue-800">Level 0 - Context Diagram</h3>
          
          <div className="flex items-center justify-center gap-8 flex-wrap">
            <div className="bg-gray-100 border-2 border-gray-400 rounded-lg p-4 text-center w-32">
              <p className="font-bold">Supervisor</p>
              <p className="text-xs text-gray-500">(External Entity)</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="text-xs text-gray-500 mb-1">Login Data</div>
              <div className="w-24 h-0.5 bg-blue-500 relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-8 border-transparent border-r-blue-500"></div>
              </div>
            </div>
            
            <div className="bg-blue-500 text-white rounded-full w-40 h-40 flex items-center justify-center text-center p-4">
              <div>
                <p className="font-bold">Written Work</p>
                <p className="font-bold">Tracking System</p>
              </div>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="text-xs text-gray-500 mb-1">Reports</div>
              <div className="w-24 h-0.5 bg-green-500 relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-l-8 border-transparent border-l-green-500"></div>
              </div>
            </div>
            
            <div className="bg-gray-100 border-2 border-gray-400 rounded-lg p-4 text-center w-32">
              <p className="font-bold">Principal</p>
              <p className="text-xs text-gray-500">(External Entity)</p>
            </div>
          </div>
        </div>

        <div className="border-2 border-gray-300 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-bold text-center mb-6 text-blue-800">Level 1 - Main Processes</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-100 border-2 border-blue-400 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">1</span>
                <span className="font-bold">User Management</span>
              </div>
              <ul className="text-sm text-gray-600 ml-10 list-disc">
                <li>Login</li>
                <li>Logout</li>
                <li>Authorization Check</li>
              </ul>
            </div>
            
            <div className="bg-green-100 border-2 border-green-400 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">2</span>
                <span className="font-bold">Subject Management</span>
              </div>
              <ul className="text-sm text-gray-600 ml-10 list-disc">
                <li>View Subjects</li>
                <li>Add New Subject</li>
                <li>Update Subject Data</li>
              </ul>
            </div>
            
            <div className="bg-purple-100 border-2 border-purple-400 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-purple-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">3</span>
                <span className="font-bold">Teacher Management</span>
              </div>
              <ul className="text-sm text-gray-600 ml-10 list-disc">
                <li>View Teachers List</li>
                <li>Add New Teacher</li>
                <li>Update Portfolio</li>
              </ul>
            </div>
            
            <div className="bg-orange-100 border-2 border-orange-400 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">4</span>
                <span className="font-bold">Student Management</span>
              </div>
              <ul className="text-sm text-gray-600 ml-10 list-disc">
                <li>View Student Data</li>
                <li>Evaluate Written Work</li>
                <li>Update Evaluations</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-2 border-gray-300 rounded-lg p-6">
          <h3 className="text-lg font-bold text-center mb-6 text-blue-800">Data Stores</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border-t-2 border-b-2 border-gray-500 p-3 text-center">
              <p className="font-bold">D1: Subjects</p>
              <p className="text-xs text-gray-500">sheets table</p>
            </div>
            <div className="border-t-2 border-b-2 border-gray-500 p-3 text-center">
              <p className="font-bold">D2: Teachers</p>
              <p className="text-xs text-gray-500">teachers table</p>
            </div>
            <div className="border-t-2 border-b-2 border-gray-500 p-3 text-center">
              <p className="font-bold">D3: Students</p>
              <p className="text-xs text-gray-500">students table</p>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>© 1447 Al-Riyadh Elementary School</p>
          <p>Design & Development: Saleh Safar Al-Ghamdi</p>
        </div>

        <div className="mt-4 text-center print:hidden">
          <button 
            onClick={() => window.print()} 
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
          >
            Print / Save as PDF
          </button>
        </div>
      </div>
    </div>
  );
}
