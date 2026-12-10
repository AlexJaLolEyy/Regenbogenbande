import CategoriesAdminView from "./categories-admin-view";
import { fetchCategories } from "./actions";

export default async function CategoriesAdminPage() {
  const initialCategories = await fetchCategories();
  return <CategoriesAdminView initialCategories={initialCategories} />;
}