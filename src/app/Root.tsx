import { Outlet, ScrollRestoration, type Location } from 'react-router-dom';

/**
 * The first page after a full load always has the key "default", so without this a page
 * would open at the scroll position of a different page.
 */
const scrollKey = ({ key, pathname }: Location) => (key === 'default' ? pathname : key);

/** New pages open at the top, and Back returns to where you were. */
export function Root() {
  return (
    <>
      <Outlet />
      <ScrollRestoration getKey={scrollKey} />
    </>
  );
}
