import React, { useState, useCallback, useRef } from 'react';
import type { EmployeeData, Employee } from './types';
import Spinner from './components/Spinner';
import EmployeeCard from './components/EmployeeCard';
import { theme } from './theme';
import { fetchEmployeeId } from './services/geminiService';

// إعلام TypeScript بأن XLSX متاح كمتغير عام
declare const XLSX: any;

interface ImportStatus {
  type: 'success' | 'error';
  message: string;
}

const parseEmployeeList = (list: string): Employee[] => {
    return list
        .split('\n')
        .map(line => {
            const match = line.match(/- الاسم: "([^"]+)", الرقم الوظيفي: "([^"]+)"/);
            if (match) {
                // Defensive trimming to handle potential whitespace in the source string
                return { name: match[1].trim(), id: match[2].trim() };
            }
            return null;
        })
        .filter((item): item is Employee => item !== null);
};

const App: React.FC = () => {
  const [fullName, setFullName] = useState<string>('');
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // New state management for employee list
  const [employees, setEmployees] = useState<Employee[]>(() => parseEmployeeList(``.trim()));
  const [isManaging, setIsManaging] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(null);
  const [newEmployee, setNewEmployee] = useState<Employee>({ name: '', id: '' });
  
  const [importStatus, setImportStatus] = useState<ImportStatus | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fix: Replaced local search with Gemini API call to make the service functional.
  const handleSearch = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    // Reset previous results
    setError(null);
    setEmployeeData(null);
    setImportStatus(null);

    const trimmedFullName = fullName.trim();

    if (!trimmedFullName) {
      setError('الرجاء إدخال اسم الموظف.');
      return;
    }
    
    if (employees.length === 0) {
      setError('قائمة الموظفين فارغة. الرجاء استيراد قائمة أولاً.');
      return;
    }

    setIsLoading(true);
    try {
      const employeeListString = employees
        .map(emp => `- الاسم: "${emp.name}", الرقم الوظيفي: "${emp.id}"`)
        .join('\n');

      const data = await fetchEmployeeId(trimmedFullName, employeeListString);
      
      if (data.found) {
        setEmployeeData(data);
      } else {
        setError(`لم يتم العثور على موظف بالاسم: "${trimmedFullName}". يرجى التحقق من الاسم والمحاولة مرة أخرى.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع.');
    } finally {
      setIsLoading(false);
    }
  }, [fullName, employees]);

  const processAndSetEmployeeList = (data: (string|number)[][]) => {
    try {
        const dataWithoutHeader = data.filter(row => row[0]?.toString().trim() !== 'الاسم' && row[1]?.toString().trim() !== 'الرقم الوظيفي');

      const newEmployees = dataWithoutHeader.map(row => {
        const name = row[0]?.toString().trim();
        const id = row[1]?.toString().trim();
        if (name && id && name.length > 0 && id.length > 0 && !name.includes('مثال:')) {
          return { name, id };
        }
        return null;
      }).filter((item): item is Employee => item !== null);

      if (newEmployees.length === 0) {
          setImportStatus({ type: 'error', message: 'لم يتم العثور على بيانات صالحة في الملف. تأكد من أن العمود الأول يحتوي على الاسم والثاني على الرقم الوظيفي.' });
          return;
      }
      
      setEmployees(newEmployees);
      setImportStatus({ type: 'success', message: `تم استيراد ${newEmployees.length} موظف بنجاح.` });
      
      setEmployeeData(null);
      setError(null);
      setFullName('');

    } catch (err) {
      setImportStatus({ type: 'error', message: 'حدث خطأ أثناء معالجة البيانات.' });
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
    if (!file) return;

    setImportStatus(null);
    setIsImporting(true);
    // Use a different loading state for importing to not affect the search button
    setIsLoading(true);

    try {
        const fileData = await new Promise<string | ArrayBuffer>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result!);
            reader.onerror = () => reject(new Error('فشل في قراءة الملف.'));
            
            if (file.name.endsWith('.csv')) {
                reader.readAsText(file);
            } else if (file.name.endsWith('.xlsx')) {
                reader.readAsArrayBuffer(file);
            } else {
                reject(new Error('الرجاء اختيار ملف بصيغة CSV أو XLSX.'));
            }
        });

        const workbook = XLSX.read(fileData, { type: file.name.endsWith('.csv') ? 'string' : 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as (string|number)[][];
        processAndSetEmployeeList(jsonData);
    } catch (err) {
        const message = err instanceof Error ? err.message : 'حدث خطأ غير متوقع.';
        if (message.includes('CSV أو XLSX') || message.includes('قراءة الملف')) {
            setImportStatus({ type: 'error', message });
        } else {
            setImportStatus({ type: 'error', message: 'حدث خطأ أثناء تحليل الملف. تأكد من أنه بصيغة صحيحة.' });
        }
    } finally {
        setIsImporting(false);
        setIsLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    try {
        const templateData = [
            ["الاسم", "الرقم الوظيفي"],
            ["مثال: عبدالله محمد الغامدي", "EMP10234"],
        ];
        const worksheet = XLSX.utils.aoa_to_sheet(templateData);
        worksheet['!cols'] = [ { wch: 40 }, { wch: 20 } ];
        if(!worksheet['!props']) worksheet['!props'] = {};
        worksheet['!props'].RTL = true;
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "بيانات الموظفين");
        XLSX.writeFile(workbook, "قالب_بيانات_الموظفين.xlsx");
    } catch (err) {
        console.error("Error creating template:", err);
        setImportStatus({ type: 'error', message: 'حدث خطأ أثناء إنشاء ملف القالب.' });
    }
  };

  // --- CRUD Handlers ---
  const handleAddNewEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmployee = {
        name: newEmployee.name.trim(),
        id: newEmployee.id.trim(),
    };

    if (trimmedEmployee.name && trimmedEmployee.id) {
        if (employees.some(emp => emp.id === trimmedEmployee.id)) {
            alert('الرقم الوظيفي موجود بالفعل.');
            return;
        }
        setEmployees(prev => [...prev, trimmedEmployee]);
        setNewEmployee({ name: '', id: '' });
    }
  };

  const handleDeleteEmployee = (idToDelete: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الموظف؟')) {
        setEmployees(prev => prev.filter(emp => emp.id !== idToDelete));
    }
  };

  const handleStartEdit = (employee: Employee) => {
    setEditingId(employee.id);
    setEditedEmployee({ ...employee });
  };
  
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditedEmployee(null);
  };

  const handleSaveEdit = () => {
    if (!editedEmployee) return;
    
    const updatedEmployee = {
      ...editedEmployee,
      name: editedEmployee.name.trim(),
    };

    setEmployees(prev => prev.map(emp => emp.id === editingId ? updatedEmployee : emp));
    handleCancelEdit();
  };


  // --- Icon Components ---
  const InfoIcon: React.FC = () => ( <svg xmlns="http://www.w3.org/2000/svg" className={theme.icons.info} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}> <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /> </svg> );
  const UploadIcon: React.FC = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}> <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /> </svg> );
  const DownloadIcon: React.FC = () => ( <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}> <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /> </svg> );
  const ManageIcon: React.FC = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>);


  return (
    <div className={theme.container.main}>
      <header className="text-center mb-8">
        <h2 className={theme.typography.collegeHeader}>الكلية التقنية الهندسية - بغداد</h2>
        <h1 className={theme.typography.header}>ابحث عن الرقم الوظيفي</h1>
        <p className={theme.typography.subheader}>أدخل أي جزء من اسم الموظف للبحث</p>
      </header>
      
      <main className={theme.card.base}>
        <form onSubmit={handleSearch}>
          <div className="mb-4">
            <label htmlFor="fullName" className={theme.typography.label}> اسم الموظف </label>
            <input type="text" id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} className={theme.forms.input} disabled={isImporting} />
          </div>
          <button type="submit" disabled={isImporting} className={theme.forms.button.primary} >
            بحث
          </button>
        </form>
      </main>

      <div className={theme.feedback.spinnerContainer}>
        {isLoading && <Spinner />}
        {error && ( <div className={theme.feedback.error} role="alert"> <strong className="font-bold">خطأ!</strong> <span className="block sm:inline ml-2">{error}</span> </div> )}
        {employeeData && <EmployeeCard data={employeeData} />}
        {!isLoading && !error && !employeeData && ( 
            <div className={theme.feedback.placeholder}>
                <InfoIcon />
                <p className="mt-2">
                    {employees.length === 0 
                        ? 'لا يوجد موظفون حاليًا. قم باستيراد قائمة للبدء.' 
                        : 'سيتم عرض نتائج البحث هنا.'}
                </p>
            </div> 
        )}
      </div>

       <section className={`${theme.card.base} mt-8`}>
        <h2 className={theme.typography.sectionTitle}>استيراد وتصدير البيانات</h2>
        <p className={`text-center ${theme.typography.body}`}>
          حمّل القالب، املأه ببيانات الموظفين ثم ارفعه لتحديث القائمة.
          <br />
          <span className="block mt-1">التنسيق: العمود الأول للاسم، والثاني للرقم الوظيفي.</span>
        </p>
        <input type="file" id="fileImporter" accept=".csv,.xlsx" onChange={handleFileChange} className="hidden" ref={fileInputRef} aria-hidden="true" />
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <button onClick={handleDownloadTemplate} disabled={isImporting} className={theme.forms.button.tertiary} > <DownloadIcon /> تحميل القالب </button>
            <button onClick={() => fileInputRef.current?.click()} disabled={isImporting} className={theme.forms.button.secondary} >
            {isImporting ? ( <> <div className={theme.icons.spinner}></div> جاري الاستيراد... </> ) : ( <> <UploadIcon /> اختر ملف بيانات </> )}
            </button>
        </div>
        {importStatus && ( <p className={`${theme.feedback.importStatus} ${importStatus.type === 'success' ? 'text-green-600' : 'text-red-600'}`}> {importStatus.message} </p> )}
      </section>

      <section className={theme.management.container}>
        <h2 className={theme.typography.sectionTitle}>إدارة قائمة الموظفين</h2>
        <button onClick={() => setIsManaging(!isManaging)} className={theme.management.toggleButton}>
          <ManageIcon />
          {isManaging ? 'إخفاء لوحة الإدارة' : `عرض وإدارة القائمة (${employees.length} موظف)`}
        </button>

        {isManaging && (
          <div className="mt-6">
            <div className="overflow-x-auto relative">
                <table className={theme.management.table}>
                    <thead className={theme.management.tableHeader}>
                        <tr>
                            <th scope="col" className={theme.management.tableHeaderCell}>الاسم</th>
                            <th scope="col" className={theme.management.tableHeaderCell}>الرقم الوظيفي</th>
                            <th scope="col" className={theme.management.tableHeaderCell}>إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className={theme.management.tableBody}>
                        {employees.map(employee => (
                            <tr key={employee.id} className={theme.management.tableRow}>
                                {editingId === employee.id ? (
                                    <>
                                        <td className={theme.management.tableCell}><input type="text" value={editedEmployee?.name ?? ''} onChange={e => setEditedEmployee(prev => prev ? {...prev, name: e.target.value} : null)} className={theme.management.tableInput}/></td>
                                        <td className={theme.management.tableCell}><input type="text" value={editedEmployee?.id ?? ''} readOnly className={`${theme.management.tableInput} bg-gray-100 cursor-not-allowed`} title="لا يمكن تعديل الرقم الوظيفي"/></td>
                                        <td className={theme.management.tableCell}>
                                            <div className={theme.management.actionButtonContainer}>
                                                <button onClick={handleSaveEdit} className={theme.management.actionButton.save}>حفظ</button>
                                                <button onClick={handleCancelEdit} className={theme.management.actionButton.cancel}>إلغاء</button>
                                            </div>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className={theme.management.tableCell}>{employee.name}</td>
                                        <td className={theme.management.tableCell}>{employee.id}</td>
                                        <td className={theme.management.tableCell}>
                                            <div className={theme.management.actionButtonContainer}>
                                                <button onClick={() => handleStartEdit(employee)} className={theme.management.actionButton.edit}>تعديل</button>
                                                <button onClick={() => handleDeleteEmployee(employee.id)} className={theme.management.actionButton.delete}>حذف</button>
                                            </div>
                                        </td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <form onSubmit={handleAddNewEmployee} className={theme.management.addForm}>
                <div className={theme.management.addFormContainer}>
                    <label htmlFor="newName" className={theme.typography.label}>اسم الموظف الجديد</label>
                    <input id="newName" type="text" placeholder="الاسم الكامل" value={newEmployee.name} onChange={e => setNewEmployee({...newEmployee, name: e.target.value})} className={theme.forms.input} required/>
                </div>
                 <div className={theme.management.addFormContainer}>
                    <label htmlFor="newId" className={theme.typography.label}>الرقم الوظيفي الجديد</label>
                    <input id="newId" type="text" placeholder="EMP12345" value={newEmployee.id} onChange={e => setNewEmployee({...newEmployee, id: e.target.value})} className={theme.forms.input} required/>
                </div>
                <button type="submit" className={theme.forms.button.primary} style={{ flexShrink: 0 }}>إضافة موظف</button>
            </form>

          </div>
        )}
      </section>

       <footer className={theme.typography.footer}>
        <p>تم التطوير بواسطة الذكاء الاصطناعي Gemini</p>
      </footer>
    </div>
  );
};

export default App;
