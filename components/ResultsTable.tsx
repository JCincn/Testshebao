interface Result {
  id: number;
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

interface ResultsTableProps {
  results: Result[];
}

export default function ResultsTable({ results }: ResultsTableProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 border-b">
              员工姓名
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 border-b">
              年度月平均工资
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 border-b">
              缴费基数
            </th>
            <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700 border-b">
              公司应缴金额
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {results.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                暂无数据，请先上传数据并执行计算
              </td>
            </tr>
          ) : (
            results.map((result) => (
              <tr key={result.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900">
                  {result.employee_name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 text-right">
                  {formatCurrency(result.avg_salary)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 text-right">
                  {formatCurrency(result.contribution_base)}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                  {formatCurrency(result.company_fee)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
