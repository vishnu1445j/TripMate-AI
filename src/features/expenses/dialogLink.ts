import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

// The open expense is in the URL (?expense=new or ?expense=<id>), on top of any page.
// So the phone's back button closes the form instead of leaving the page.
const PARAM = 'expense';

/** Props for a <Link> that opens the expense form above the current page. */
export function useExpenseLink() {
  const { search } = useLocation();
  return (expense: string) => {
    const params = new URLSearchParams(search);
    params.set(PARAM, expense);
    return { to: { search: params.toString() }, state: { openedHere: true }, preventScrollReset: true };
  };
}

export function useOpenExpense() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const close = () => {
    if (state?.openedHere) return navigate(-1);
    // Opened from a saved link: going back would leave the app.
    params.delete(PARAM);
    setParams(params, { replace: true, preventScrollReset: true });
  };
  return { expenseId: params.get(PARAM), close };
}
