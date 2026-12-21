import { useRouteError } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { PageMessage } from '@/components/ui/PageState';

export function NotFound() {
  return (
    <PageMessage title="Page not found" action={<ButtonLink to="/trips">Go to my trips</ButtonLink>}>
      This link is wrong, or the page has moved.
    </PageMessage>
  );
}

export function CrashPage() {
  console.error(useRouteError());
  const reload = <Button onClick={() => window.location.reload()}>Reload the page</Button>;
  return (
    <PageMessage title="This page stopped working" action={reload}>
      Your saved trips and expenses are safe.
    </PageMessage>
  );
}
