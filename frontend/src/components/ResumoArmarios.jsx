export function ResumoArmarios({ armarios }) {
  const reservados = armarios.filter((armario) => armario.reservado).length;

  const cartoes = [
    {
      rotulo: "Total",
      valor: armarios.length,
      estilo: "bg-white text-stone-900",
    },
    {
      rotulo: "Disponíveis",
      valor: armarios.length - reservados,
      estilo: "bg-emerald-50 text-emerald-900",
    },
    {
      rotulo: "Reservados",
      valor: reservados,
      estilo: "bg-stone-100 text-stone-800",
    },
  ];

  return (
    <dl className="grid grid-cols-3 gap-3">
      {cartoes.map((cartao) => (
        <div
          key={cartao.rotulo}
          className={`rounded-2xl border border-stone-200 p-4 ${cartao.estilo}`}
        >
          <dt className="text-xs font-medium opacity-75 sm:text-sm">
            {cartao.rotulo}
          </dt>
          <dd className="mt-1 text-2xl font-bold sm:text-3xl">
            {cartao.valor}
          </dd>
        </div>
      ))}
    </dl>
  );
}
