import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';

export default function RouteError() {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-ink px-6 text-center text-bone">
      <p className="eyebrow mb-4">{notFound ? 'Error 404' : 'Something broke'}</p>
      <h1 className="text-5xl">{notFound ? 'Page not found' : 'We hit a snag'}</h1>
      <p className="mt-4 max-w-md text-ash">
        {notFound ? 'The page you are looking for does not exist.' : 'Please refresh the page. If it keeps happening, let us know in the chat.'}
      </p>
      <Link to="/" className="mt-8 rounded-full bg-crimson px-6 py-3 text-sm font-medium text-white">
        Back to home
      </Link>
    </div>
  );
}
