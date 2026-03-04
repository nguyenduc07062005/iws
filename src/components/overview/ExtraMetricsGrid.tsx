import Icon from "../ui/Icon";

export default function ExtraMetricsGrid() {
  // Placeholder values (sau này map từ API)
  const dewPoint = "24°C";
  const cloudCover = "20%";

  return (
    <div className="grid grid-cols-2 gap-5">
      <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-50 hover:shadow-lg transition-all group">
        <div className="w-8 h-8 rounded-full bg-blue-50 mb-3 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
          <Icon name="water" className="text-lg" />
        </div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
          Dew Point
        </p>
        <p className="text-slate-800 text-xl font-bold">{dewPoint}</p>
      </div>

      <div className="bg-white p-5 rounded-3xl shadow-soft border border-slate-50 hover:shadow-lg transition-all group">
        <div className="w-8 h-8 rounded-full bg-slate-50 mb-3 flex items-center justify-center text-slate-500 group-hover:bg-slate-700 group-hover:text-white transition-colors">
          <Icon name="cloud_queue" className="text-lg" />
        </div>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
          Cloud Cover
        </p>
        <p className="text-slate-800 text-xl font-bold">{cloudCover}</p>
      </div>
    </div>
  );
}
