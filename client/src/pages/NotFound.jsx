import Button from '../components/ui/Button.jsx';
import Seo from '../components/ui/Seo.jsx';

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80dvh] flex-col items-center justify-center pt-24 text-center">
      <Seo title="Page not found" noindex />
      <p className="font-display text-[8rem] leading-none text-smoke sm:text-[12rem]">404</p>
      <h1 className="-mt-4 text-4xl sm:text-5xl">This page washed out</h1>
      <p className="mt-4 max-w-md text-ash">The page you are looking for does not exist or has moved.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button to="/">Back to home</Button>
        <Button to="/gallery" variant="outline">
          Browse the gallery
        </Button>
      </div>
    </section>
  );
}
