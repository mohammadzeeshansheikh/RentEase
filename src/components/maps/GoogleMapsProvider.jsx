import { APIProvider } from '@vis.gl/react-google-maps';

export const HAS_GOOGLE_MAPS_KEY = Boolean(
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY &&
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY !== 'MY_GOOGLE_MAPS_API_KEY'
);

export default function GoogleMapsProvider({ children }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!apiKey || apiKey === 'MY_GOOGLE_MAPS_API_KEY') {
    return children;
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language="en"
      region="IN"
      libraries={['places', 'marker', 'geometry']}
    >
      {children}
    </APIProvider>
  );
}
