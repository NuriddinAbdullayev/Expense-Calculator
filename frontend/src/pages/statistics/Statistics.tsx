import { Bar, Doughnut } from "react-chartjs-2";
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from "chart.js";
import Layout from "../../components/layout/Layout";
import Card from "../../components/ui/Card";
import ErrorMessage from "../../components/ui/ErrorMessage";
import Money from "../../components/ui/Money";
import Spinner from "../../components/ui/Spinner";
import { useStatistics } from "../../hooks/useStatistics";

ChartJS.register(ArcElement, BarElement, CategoryScale, Legend, LinearScale, Tooltip);
interface Summary { totalIncome: number; totalExpense: number; }
interface CategoryStat { category: string; total: number; count: number; }
interface MonthlyStat { month: string; income: number; expense: number; }

const colors = ["#0f766e", "#14b8a6", "#f59e0b", "#f97316", "#6366f1", "#ec4899"];

export default function Statistics() {
  const { summary, categories, monthly } = useStatistics();
  if (summary.isLoading || categories.isLoading || monthly.isLoading) return <Layout><Spinner /></Layout>;
  if (summary.error || categories.error || monthly.error) return <Layout><ErrorMessage message="We could not load your spending insights." /></Layout>;
  const totals = summary.data as Summary | undefined;
  const categoryData = (categories.data ?? []) as CategoryStat[];
  const monthlyData = (monthly.data ?? []) as MonthlyStat[];
  const topCategory = [...categoryData].sort((a, b) => b.total - a.total)[0];

  return <Layout><div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-3">
      <Card title="Income"><p className="text-3xl font-bold text-emerald-700"><Money amount={totals?.totalIncome ?? 0} /></p></Card>
      <Card title="Spent"><p className="text-3xl font-bold text-rose-600"><Money amount={totals?.totalExpense ?? 0} /></p></Card>
      <Card title="Most expensive category"><p className="text-xl font-bold">{topCategory?.category ?? "No spending yet"}</p><p className="mt-1 text-sm text-slate-500">{topCategory ? <Money amount={topCategory.total} /> : "Add an expense to see this"}</p></Card>
    </div>
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Spending by category">{categoryData.length ? <div className="mx-auto max-w-md"><Doughnut data={{ labels: categoryData.map((item) => item.category), datasets: [{ data: categoryData.map((item) => item.total), backgroundColor: colors, borderWidth: 0 }] }} options={{ plugins: { legend: { position: "bottom" } } }} /></div> : <Empty />}</Card>
      <Card title="Monthly cash flow">{monthlyData.length ? <Bar data={{ labels: monthlyData.map((item) => item.month), datasets: [{ label: "Income", data: monthlyData.map((item) => item.income), backgroundColor: "#14b8a6", borderRadius: 6 }, { label: "Expenses", data: monthlyData.map((item) => item.expense), backgroundColor: "#fb7185", borderRadius: 6 }] }} options={{ responsive: true, plugins: { legend: { position: "bottom" } } }} /> : <Empty />}</Card>
    </div>
    <Card title="Category detail">{categoryData.length ? <div className="divide-y divide-slate-100">{categoryData.sort((a, b) => b.total - a.total).map((item) => <div key={item.category} className="flex items-center justify-between py-3"><div><p className="font-medium text-slate-800">{item.category}</p><p className="text-sm text-slate-500">{item.count} transaction{item.count === 1 ? "" : "s"}</p></div><p className="font-semibold"><Money amount={item.total} /></p></div>)}</div> : <Empty />}</Card>
  </div></Layout>;
}
function Empty() { return <p className="py-10 text-center text-sm text-slate-500">No data yet. Add income and expenses to reveal your trends.</p>; }
