import { useState, useEffect } from 'react';
import { X, Mail, User, Phone, Send } from 'lucide-react';
import { Button } from './ui/button';
import { useAuth0 } from '@auth0/auth0-react';
import { createContact } from '../lib/contactApi';

interface TalkToMeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TalkToMeModal({ isOpen, onClose }: TalkToMeModalProps) {
  const { user, isAuthenticated } = useAuth0();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Pre-populate form with user data if authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || ''
      }));
    }
  }, [isAuthenticated, user]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSubmitStatus('idle');
      if (!isAuthenticated) {
        setFormData({
          name: '',
          email: '',
          phone: '',
          message: ''
        });
      }
    }
  }, [isOpen, isAuthenticated]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const res = await createContact({
        name: formData.name,
        email: formData.email,
        subject: `Message from ${formData.name}`, // Provide a proper subject
        message: formData.message,
      });
      
      setSubmitStatus('success');
      // Don't auto-close, let user close manually
      
      // res.threadId is available if you want to deep link admin page
      console.log('Contact created with threadId:', res.threadId);
    } catch (error: any) {
      console.error('Error sending message:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
  <div className="bg-elevated dark:bg-gray-800/95 backdrop-blur-sm rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-subtle dark:border-subtle">
        {/* Header */}
  <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-2">
            <Mail size={20} className="text-[--color-accent]" />
            <h2 className="text-xl font-semibold text-primary">
              Talk to Me
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded-md text-subtle"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>
        {/* Ultra subtle divider */}
        <div className="h-px mx-6 bg-[rgba(0,0,0,0.03)] dark:bg-[rgba(255,255,255,0.06)]" />

        {/* Content */}
        <div className="p-6">
          {submitStatus === 'success' ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send size={24} className="text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-medium text-primary mb-2">
                Message Sent!
              </h3>
              <p className="text-muted mb-6">
                Thanks for reaching out. I'll get back to you soon!
              </p>
              <Button
                onClick={onClose}
                type="button"
                className="mt-2 px-6"
              >
                Close
              </Button>
            </div>
          ) : (
            <>
              <p className="text-muted mb-6">
                I'd love to hear from you! Send me a message and I'll get back to you as soon as possible.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-primary mb-2">
                    <User size={16} className="inline mr-1" />
                    Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    disabled={isAuthenticated}
                    className="w-full px-3 py-2 border border-contrast rounded-md bg-input dark:bg-input text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent] disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="Your full name"
                  />
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-primary mb-2">
                    <Mail size={16} className="inline mr-1" />
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    disabled={isAuthenticated}
                    className="w-full px-3 py-2 border border-contrast rounded-md bg-input dark:bg-input text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent] disabled:opacity-50 disabled:cursor-not-allowed"
                    placeholder="your.email@example.com"
                  />
                </div>

                {/* Phone Field */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-primary mb-2">
                    <Phone size={16} className="inline mr-1" />
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-contrast rounded-md bg-input dark:bg-input text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent]"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                {/* Message Field */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-primary mb-2">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    className="w-full px-3 py-2 border border-contrast rounded-md bg-input dark:bg-input text-primary placeholder-muted focus:outline-none focus:ring-2 focus:ring-[--color-accent] resize-none"
                    placeholder="Tell me about your project, question, or just say hello!"
                  />
                </div>

                {/* Error Message */}
                {submitStatus === 'error' && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                    <p className="text-sm text-red-600 dark:text-red-400">
                      There was an error sending your message. Please try again or email me directly.
                    </p>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Message
                    </>
                  )}
                </Button>
              </form>

              {/* Auth Status */}
              {isAuthenticated && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                  <p className="text-sm text-accent">
                    Your name and email are automatically filled from your profile.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
