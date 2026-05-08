/**
 * ContentUploadForm Component - Upload content form
 */

import { useState } from 'react';
import ContentService from '../../services/content.service';
import useFileValidator from '../../hooks/useFileValidator';
import useToast from '../../hooks/useToast';
import ImagePreview from './ImagePreview';

export default function ContentUploadForm({ onSuccess }) {
  const { showToast } = useToast();
  const { file, preview, setFile, clearFile, error: fileError } = useFileValidator();
  
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    description: '',
    startTime: '',
    endTime: '',
    rotationDuration: '',
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }

    if (!file) {
      newErrors.file = 'File is required';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    }

    // Validate end time is after start time
    if (formData.startTime && formData.endTime) {
      const start = new Date(formData.startTime);
      const end = new Date(formData.endTime);
      if (end <= start) {
        newErrors.endTime = 'End time must be after start time';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      showToast('Please fix the errors in the form', 'error');
      return;
    }

    if (fileError) {
      showToast(fileError, 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      // Create FormData
      const data = new FormData();
      data.append('title', formData.title);
      data.append('subject', formData.subject);
      data.append('description', formData.description);
      data.append('file', file);
      data.append('startTime', formData.startTime);
      data.append('endTime', formData.endTime);
      if (formData.rotationDuration) {
        data.append('rotationDuration', formData.rotationDuration);
      }

      await ContentService.uploadContent(data);
      
      showToast('Content uploaded successfully', 'success');
      
      // Reset form
      setFormData({
        title: '',
        subject: '',
        description: '',
        startTime: '',
        endTime: '',
        rotationDuration: '',
      });
      clearFile();
      setErrors({});

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Upload error:', error);
      showToast(error.message || 'Failed to upload content', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold text-gray-900">Upload Content</h2>

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Title <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          aria-required="true"
          aria-describedby={errors.title ? 'title-error' : undefined}
          className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
            errors.title
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-primary focus:ring-primary'
          }`}
        />
        {errors.title && <p id="title-error" className="mt-1 text-sm text-red-600" role="alert">{errors.title}</p>}
      </div>

      {/* Subject */}
      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
          Subject <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          aria-required="true"
          aria-describedby={errors.subject ? 'subject-error' : undefined}
          className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
            errors.subject
              ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-primary focus:ring-primary'
          }`}
        />
        {errors.subject && <p id="subject-error" className="mt-1 text-sm text-red-600" role="alert">{errors.subject}</p>}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={formData.description}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
        />
      </div>

      {/* File Upload */}
      <div>
        <label htmlFor="file" className="block text-sm font-medium text-gray-700">
          File (JPG, PNG, GIF - Max 10MB) <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <input
          type="file"
          id="file"
          accept="image/jpeg,image/png,image/gif"
          onChange={handleFileChange}
          aria-required="true"
          aria-describedby={errors.file || fileError ? 'file-error' : undefined}
          className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90"
        />
        {(errors.file || fileError) && (
          <p id="file-error" className="mt-1 text-sm text-red-600" role="alert">
            {errors.file || fileError}
          </p>
        )}
        
        {/* Image Preview */}
        {preview && (
          <div className="mt-4">
            <ImagePreview previewUrl={preview} alt="Upload preview" />
          </div>
        )}
      </div>

      {/* Start Time + End Time — side by side on sm+ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="startTime" className="block text-sm font-medium text-gray-700">
            Start Time <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            type="datetime-local"
            id="startTime"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            aria-required="true"
            aria-describedby={errors.startTime ? 'startTime-error' : undefined}
            className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
              errors.startTime
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-primary focus:ring-primary'
            }`}
          />
          {errors.startTime && <p id="startTime-error" className="mt-1 text-sm text-red-600" role="alert">{errors.startTime}</p>}
        </div>

        <div>
          <label htmlFor="endTime" className="block text-sm font-medium text-gray-700">
            End Time <span className="text-red-500" aria-hidden="true">*</span>
          </label>
          <input
            type="datetime-local"
            id="endTime"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            aria-required="true"
            aria-describedby={errors.endTime ? 'endTime-error' : undefined}
            className={`mt-1 block w-full rounded-md shadow-sm sm:text-sm ${
              errors.endTime
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-primary focus:ring-primary'
            }`}
          />
          {errors.endTime && <p id="endTime-error" className="mt-1 text-sm text-red-600" role="alert">{errors.endTime}</p>}
        </div>
      </div>

      {/* Rotation Duration */}
      <div>
        <label htmlFor="rotationDuration" className="block text-sm font-medium text-gray-700">
          Rotation Duration (seconds)
        </label>
        <input
          type="number"
          id="rotationDuration"
          name="rotationDuration"
          min="1"
          value={formData.rotationDuration}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          aria-disabled={isSubmitting}
          className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Uploading...' : 'Upload Content'}
        </button>
      </div>
    </form>
  );
}
