'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function UploadPage() {
  const router = useRouter();
  const [citiesFile, setCitiesFile] = useState<File | null>(null);
  const [salariesFile, setSalariesFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const citiesInputRef = useRef<HTMLInputElement>(null);
  const salariesInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async () => {
    if (!citiesFile || !salariesFile) {
      setMessage({ type: 'error', text: '请同时选择两个文件' });
      return;
    }

    setLoading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('citiesFile', citiesFile);
    formData.append('salariesFile', salariesFile);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        setMessage({
          type: 'success',
          text: `上传成功！cities: ${data.citiesCount} 条，salaries: ${data.salariesCount} 条`,
        });
      } else {
        setMessage({ type: 'error', text: data.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '上传失败，请重试' });
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/calculate', { method: 'POST' });
      const data = await res.json();

      if (data.success) {
        setMessage({
          type: 'success',
          text: `计算完成！共处理 ${data.resultsCount} 位员工的数据`,
        });
      } else {
        setMessage({ type: 'error', text: data.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '计算失败，请重试' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="text-blue-600 hover:text-blue-800 mb-4 inline-flex items-center"
          >
            <svg
              className="w-5 h-5 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            返回主页
          </button>
          <h1 className="text-3xl font-bold text-gray-900">数据上传与计算</h1>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">上传 Excel 文件</h2>

          {/* Cities File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              城市社保标准文件 (cities.xlsx)
            </label>
            <input
              ref={citiesInputRef}
              type="file"
              accept=".xlsx"
              onChange={(e) => setCitiesFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {citiesFile && (
              <p className="mt-2 text-sm text-green-600">已选择: {citiesFile.name}</p>
            )}
          </div>

          {/* Salaries File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              员工工资文件 (salaries.xlsx)
            </label>
            <input
              ref={salariesInputRef}
              type="file"
              accept=".xlsx"
              onChange={(e) => setSalariesFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {salariesFile && (
              <p className="mt-2 text-sm text-green-600">已选择: {salariesFile.name}</p>
            )}
          </div>

          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? '上传中...' : '上传数据'}
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">执行计算</h2>
          <p className="text-gray-600 mb-6">
            点击下方按钮，根据上传的数据计算每位员工的社保公积金费用，并将结果存储到数据库。
          </p>
          <button
            onClick={handleCalculate}
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? '计算中...' : '执行计算并存储结果'}
          </button>
        </div>

        {/* Message Display */}
        {message && (
          <div
            className={`mt-6 p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </main>
  );
}
