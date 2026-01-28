import React, { useState, useEffect } from 'react';
import { FileText, Download, X, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

const API_BASE_URL = 'https://a2.onetradebot.com/api';

const AnswerKeyViewer = ({ examId, examTitle, onClose }) => {
  const [answerKey, setAnswerKey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [excelData, setExcelData] = useState(null);
  const [excelError, setExcelError] = useState(false);
  const [questionsMap, setQuestionsMap] = useState({}); // Store question details

  useEffect(() => {
    fetchAnswerKey();
  }, [examId]);

  const fetchAnswerKey = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE_URL}/answer-keys/${examId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (response.status === 404) {
        setError('Answer key not available');
        return;
      }

      if (response.status === 403) {
        setError('Answer key will be available later');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch answer key');
      }

      const data = await response.json();
      setAnswerKey(data);

      // If answers array exists, fetch question details
      if (data.answers && data.answers.length > 0) {
        await fetchQuestionDetails(data.answers);
      }

      // If file exists, try to parse it
      if (data.file && (data.fileType === 'xls' || data.fileType === 'xlsx')) {
        parseExcelFile(data.file);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch question details for all questions
  const fetchQuestionDetails = async (answers) => {
    try {
      const token = localStorage.getItem('accessToken');
      const questionIds = answers
        .map(a => a.question)
        .filter(qId => qId && qId.length === 24); // Filter valid MongoDB IDs

      if (questionIds.length === 0) return;

      const questionsData = {};
      
      // Fetch all questions in parallel
      await Promise.all(
        questionIds.map(async (qId) => {
          try {
            const res = await fetch(`${API_BASE_URL}/questions/details/${qId}`, {
              headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            
            if (res.ok) {
              const questionData = await res.json();
              questionsData[qId] = questionData.question || questionData.questionText || questionData.text || qId;
            }
          } catch (err) {
            console.error(`Failed to fetch question ${qId}:`, err);
          }
        })
      );

      setQuestionsMap(questionsData);
    } catch (err) {
      console.error('Error fetching question details:', err);
    }
  };

  const parseExcelFile = async (filePath) => {
    try {
      const fileUrl = `https://a2.onetradebot.com/${filePath}`;
      
      // Try with auth token first
      const token = localStorage.getItem('accessToken');
      let response = await fetch(fileUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      // If fails, try without token
      if (!response.ok) {
        response = await fetch(fileUrl);
      }

      if (!response.ok) {
        throw new Error('File not accessible');
      }

      const arrayBuffer = await response.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
      
      setExcelData(jsonData);
      setExcelError(false);
    } catch (err) {
      console.error('Excel parsing error:', err);
      setExcelError(true);
    }
  };

  const handleDownload = () => {
    if (answerKey?.file) {
      const fileUrl = `https://a2.onetradebot.com/${answerKey.file}`;
      window.open(fileUrl, '_blank');
    }
  };

  const renderAnswerArray = () => {
    if (!answerKey?.answers || answerKey.answers.length === 0) {
      return null;
    }

    return (
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
          Answer Key
        </h3>
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {answerKey.answers.map((answer, index) => {
            // Get question text from questionsMap or use the answer.question field
            const questionId = answer.question;
            const questionText = questionsMap[questionId] || answer.questionText || answer.question;
            
            // Check if it's still an ID (24 char MongoDB ID) and show loading or fallback
            const isStillId = questionText && questionText.length === 24 && /^[a-f0-9]+$/i.test(questionText);
            const displayText = isStillId ? 'Loading question...' : questionText;

            return (
              <div
                key={index}
                className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-semibold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-700 font-medium mb-2">
                      {displayText || `Question ${index + 1}`}
                    </p>
                    <div className="bg-green-50 border border-green-200 rounded-md p-3">
                      <p className="text-sm text-gray-600 mb-1">Correct Answer:</p>
                      <p className="text-green-700 font-semibold">
                        {answer.correctAnswer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderExcelTable = () => {
    if (!excelData || excelData.length === 0) {
      return null;
    }

    return (
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
          Answer Key (Excel)
        </h3>
        <div className="overflow-auto max-h-[500px] border rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                {excelData[0]?.map((header, idx) => (
                  <th
                    key={idx}
                    className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider border-r last:border-r-0"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {excelData.slice(1).map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-gray-50">
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className="px-4 py-3 text-sm text-gray-900 border-r last:border-r-0 whitespace-nowrap"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderFilePreview = () => {
    if (!answerKey?.file) {
      return null;
    }

    const fileType = answerKey.fileType?.toLowerCase();
    const fileUrl = `https://a2.onetradebot.com/${answerKey.file}`;

    // For Excel files
    if (fileType === 'xls' || fileType === 'xlsx') {
      if (excelData) {
        return renderExcelTable();
      }
      if (excelError) {
        return (
          <div className="text-center py-8">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
            <p className="text-gray-600 mb-4">
              Unable to preview Excel file. You can download it below.
            </p>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 mx-auto"
            >
              <Download size={18} />
              Download Answer Key
            </button>
          </div>
        );
      }
      return (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-3">Loading Excel file...</p>
        </div>
      );
    }

    // For PDF files
    if (fileType === 'pdf') {
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
            Answer Key (PDF)
          </h3>
          <iframe
            src={fileUrl}
            className="w-full h-[500px] border rounded-lg"
            title="Answer Key PDF"
          />
          <button
            onClick={handleDownload}
            className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Download size={18} />
            Download PDF
          </button>
        </div>
      );
    }

    // For Image files
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileType)) {
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
            Answer Key (Image)
          </h3>
          <img
            src={fileUrl}
            alt="Answer Key"
            className="w-full max-h-[500px] object-contain border rounded-lg"
          />
          <button
            onClick={handleDownload}
            className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <Download size={18} />
            Download Image
          </button>
        </div>
      );
    }

    // For other file types (Word, etc.)
    return (
      <div className="text-center py-8">
        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 mb-4">
          File Type: {fileType?.toUpperCase()}
        </p>
        <button
          onClick={handleDownload}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 mx-auto"
        >
          <Download size={20} />
          Download Answer Key
        </button>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading answer key...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <p className="text-gray-800 text-lg font-semibold mb-2">
              {error}
            </p>
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-transparent flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Answer Key - {examTitle}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Priority 1: Show answer array if exists */}
          {answerKey?.answers && answerKey.answers.length > 0 && renderAnswerArray()}

          {/* Priority 2: Show file preview if exists */}
          {answerKey?.file && (
            <div className={answerKey?.answers?.length > 0 ? 'mt-6' : ''}>
              {renderFilePreview()}
            </div>
          )}

          {/* No data case */}
          {(!answerKey?.answers || answerKey.answers.length === 0) && !answerKey?.file && (
            <div className="text-center py-12">
              <FileText className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No answer key data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnswerKeyViewer;
