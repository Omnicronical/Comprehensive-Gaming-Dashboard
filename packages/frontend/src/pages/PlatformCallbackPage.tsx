import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePlatformStore } from '../store/platformStore';

export default function PlatformCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { linkPlatform } = usePlatformStore();
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the full URL with all query parameters
        const fullUrl = window.location.href;
        const state = searchParams.get('state');

        if (!state) {
          throw new Error('Missing state parameter');
        }

        // Determine platform from state or URL
        // For now, we'll assume Steam since that's what we're testing
        const platform = 'steam';

        // For Steam OpenID, the entire URL is the "code"
        const code = fullUrl;

        console.log('Callback URL:', fullUrl);
        console.log('State:', state);
        console.log('Code length:', code.length);

        if (!code || code.length === 0) {
          throw new Error('No callback URL received');
        }

        setStatus('processing');
        await linkPlatform(platform, code, state);

        setStatus('success');

        // Redirect to platforms page after a short delay
        setTimeout(() => {
          navigate('/platforms');
        }, 2000);
      } catch (err: unknown) {
        const error = err as { response?: { data?: { error?: string } }; message?: string };
        console.error('Platform linking error:', error);
        setError(error.response?.data?.error || error.message || 'Failed to link platform');
        setStatus('error');
      }
    };

    handleCallback();
  }, [searchParams, linkPlatform, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card p-8 max-w-md w-full text-center">
        {status === 'processing' && (
          <>
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold text-white mb-2">Connecting Platform...</h2>
            <p className="text-white/70">Please wait while we link your account</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-white mb-2">Success!</h2>
            <p className="text-white/70">Your platform has been connected</p>
            <p className="text-white/50 text-sm mt-4">Redirecting...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-white mb-2">Connection Failed</h2>
            <p className="text-white/70 mb-4">{error}</p>
            <button
              onClick={() => navigate('/platforms')}
              className="glass-card px-6 py-2 text-white hover:bg-white/20 transition-all"
            >
              Back to Platforms
            </button>
          </>
        )}
      </div>
    </div>
  );
}
