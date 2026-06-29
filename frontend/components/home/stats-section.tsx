const stats = [
  { value: "+5000", label: "طالب مسجل" },
  { value: "+50", label: "كورس تعليمي" },
  { value: "95%", label: "نسبة رضا الطلاب" },
  { value: "21", label: "يوم تجربة مجانية" },
];

export function StatsSection() {
  return (
    <section className="border-y border-stellar-gray bg-white px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="font-heading text-3xl font-bold text-orbit-purple">{stat.value}</p>
            <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
