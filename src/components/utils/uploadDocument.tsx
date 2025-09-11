'use client';

import type React from 'react';

import { useState, useRef } from 'react';
import { Upload, FileText, Check, X, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCasesStore } from '@/store/cases';
import { useOCRstore } from '@/store/cases/ocr';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
} from '../ui/alert-dialog';
import useAuthStore from '@/store/global/user';
import { set } from 'date-fns';

interface UploadDocumentProps {
  onSuccess?: () => void;
}

interface PasswordRequiredError {
  status: string;
  error_type: string;
  message: string;
}

export default function UploadDocument({ onSuccess }: UploadDocumentProps) {
  const caseDetail = useCasesStore((state) => state.casesFileNo);
  const getCaseAttachments = useCasesStore((state) => state.getCaseAttachments);
  const userDetails = useAuthStore((state) => state.userDetails);
  const uploadOcrDocument = useOCRstore((state) => state.postUploadOcrFile);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState<
    'idle' | 'processing' | 'success' | 'error' | 'password_required'
  >('idle');
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [pdfPassword, setPdfPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isPdfFile =
    file?.type === 'application/pdf' || /\.pdf$/i.test(file?.name ?? '');

  const validateFile = (selectedFile: File): string | null => {
    if (!/\.pdf$/i.test(selectedFile.name)) {
      return 'Only PDF files are allowed.';
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      return 'File size must not exceed 10MB.';
    }
    return null;
  };

  const handleFileSelection = (selectedFile: File) => {
    const error = validateFile(selectedFile);
    if (error) {
      alert(error);
      return;
    }

    setFile(selectedFile);
    setProcessingStatus('idle');
    setPdfPassword('');
    setPasswordError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFileSelection(selectedFile);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set drag over to false if we're leaving the drop zone entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Ensure the drag effect is set to copy
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      const droppedFile = droppedFiles[0];
      handleFileSelection(droppedFile);
    }
  };

  const performUpload = async (password?: string) => {
    if (!file || !caseDetail?.case_fileno) return;

    setIsUploading(true);
    setUploadProgress(0);
    setProcessingStatus('idle');

    // Fake progress animation
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      const uploadParams: any = {
        fileNo: caseDetail.case_fileno,
        documentFile: file,
        uploadBy: userDetails?.username,
        branchCode: caseDetail.case_open_by_branch,
        description: 'LI OCR upload',
      };

      // Add password if provided
      if (password) {
        uploadParams.pdf_password = password;
      }

      const response = await uploadOcrDocument(uploadParams);

      clearInterval(interval);
      setUploadProgress(100);
      setIsUploading(false);

      if (response.ok) {
        setProcessingStatus('success');
        setShowPasswordDialog(false);
        setPdfPassword('');
        setPasswordError('');
        setTimeout(() => {
          setShowSuccessAlert(false);
        }, 2000);
        if (onSuccess) onSuccess();
      } else {
        // Check if the error is password-related
        const errorData = response.data as PasswordRequiredError;
        if (errorData?.error_type === 'password_required') {
          setProcessingStatus('password_required');
          setShowPasswordDialog(true);
          setPasswordError('');
        } else {
          setProcessingStatus('error');
          setShowSuccessAlert(false);
        }
      }
    } catch (error) {
      clearInterval(interval);
      setIsUploading(false);
      setProcessingStatus('error');
      setShowSuccessAlert(false);
    }
  };

  const handleUpload = async () => {
    if (!file || !caseDetail?.case_fileno) return;
    setShowSuccessAlert(true);
    await performUpload();
  };

  const handlePasswordSubmit = async () => {
    if (!pdfPassword.trim()) {
      setPasswordError('Please enter a password');
      return;
    }

    setPasswordError('');
    setShowPasswordDialog(false);
    setShowSuccessAlert(true);
    await performUpload(pdfPassword);
  };

  const handlePasswordCancel = () => {
    setShowPasswordDialog(false);
    setPdfPassword('');
    setPasswordError('');
    setShowSuccessAlert(false);
    setProcessingStatus('idle');
  };

  return (
    <Card className="md:col-span-1">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">
          Upload LI for OCR
        </CardTitle>
      </CardHeader>
      <CardContent>
        {processingStatus === 'success' ? (
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex items-center gap-2 text-green-600 mb-2">
              <Check className="h-5 w-5" />
              <span className="font-medium">
                {isPdfFile
                  ? 'Document processed successfully'
                  : 'Image uploaded successfully'}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              {isPdfFile
                ? 'The document has been processed with OCR and is ready for review.'
                : 'The image has been uploaded successfully. OCR may not apply.'}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{file?.name}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFile(null);
                  setProcessingStatus('idle');
                  setPdfPassword('');
                  setPasswordError('');
                }}
              >
                Upload another
              </Button>
            </div>
          </div>
        ) : processingStatus === 'error' ? (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex items-center gap-2 text-red-600 mb-2">
              <X className="h-5 w-5" />
              <span className="font-medium">Upload Failed</span>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Something went wrong while uploading your document. Please try
              again.
            </p>
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setProcessingStatus('idle');
                  setFile(null);
                  setPdfPassword('');
                  setPasswordError('');
                }}
              >
                Try Again
              </Button>
            </div>
          </div>
        ) : processingStatus === 'password_required' ? (
          <div className="bg-amber-50 border border-amber-200 rounded-md p-4">
            <div className="flex items-center gap-2 text-amber-600 mb-2">
              <Lock className="h-5 w-5" />
              <span className="font-medium">Password Required</span>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              This PDF is password protected. Please provide the password to
              continue processing.
            </p>
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPasswordDialog(true)}
              >
                Enter Password
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div
              className={`border-2 border-dashed rounded-md p-4 mb-4 transition-colors cursor-pointer ${
                isDragOver
                  ? 'border-purple-400 bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              {file ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-purple-100 rounded-md flex items-center justify-center">
                      <FileText className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                      setPdfPassword('');
                      setPasswordError('');
                    }}
                    disabled={isUploading || processingStatus === 'processing'}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 pointer-events-none">
                  <div
                    className={`h-12 w-12 rounded-full flex items-center justify-center mb-3 transition-colors ${
                      isDragOver ? 'bg-purple-200' : 'bg-purple-100'
                    }`}
                  >
                    <Upload
                      className={`h-6 w-6 transition-colors ${
                        isDragOver ? 'text-purple-700' : 'text-purple-600'
                      }`}
                    />
                  </div>
                  <p
                    className={`text-sm font-medium transition-colors ${
                      isDragOver ? 'text-purple-700' : 'text-gray-700'
                    }`}
                  >
                    {isDragOver
                      ? 'Drop your PDF file here'
                      : 'Drag & drop or click to upload'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">.pdf (Max 10MB)</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {isUploading && (
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
              </div>
            )}

            {processingStatus === 'processing' && (
              <div className="flex items-center justify-center gap-2 py-2 text-amber-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-600"></div>
                <span className="text-sm">Processing document with OCR...</span>
              </div>
            )}

            <Button
              className="w-full bg-blue-600 hover:bg-blue-700 mt-2"
              disabled={
                !file || isUploading || processingStatus === 'processing'
              }
              onClick={handleUpload}
            >
              Process Document
            </Button>
          </>
        )}
      </CardContent>

      {/* Password Input Dialog */}
      <AlertDialog
        open={showPasswordDialog}
        onOpenChange={setShowPasswordDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-amber-600" />
              PDF Password Required
            </AlertDialogTitle>
            <AlertDialogDescription>
              This PDF document is password protected. Please enter the password
              to unlock and process the document.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="pdf-password">Password</Label>
              <Input
                id="pdf-password"
                type="password"
                placeholder="Enter PDF password"
                value={pdfPassword}
                onChange={(e) => {
                  setPdfPassword(e.target.value);
                  setPasswordError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handlePasswordSubmit();
                  }
                }}
                className={passwordError ? 'border-red-500' : ''}
              />
              {passwordError && (
                <p className="text-sm text-red-600">{passwordError}</p>
              )}
            </div>
          </div>
          <AlertDialogFooter>
            <Button variant="outline" onClick={handlePasswordCancel}>
              Cancel
            </Button>
            <Button onClick={handlePasswordSubmit}>Unlock & Process</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Success Alert Dialog */}
      <AlertDialog open={showSuccessAlert} onOpenChange={setShowSuccessAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Document Processing</AlertDialogTitle>
            <AlertDialogDescription>
              Your document has been uploaded successfully and is now being
              processed with OCR. Please wait on this screen while we process
              your document. This message will close automatically in 10
              seconds.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex items-center justify-center gap-3 py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-sm text-gray-600">
              Processing document...
            </span>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
