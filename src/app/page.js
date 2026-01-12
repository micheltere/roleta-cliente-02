import Roleta from '../components/Roleta';

export default function Home() {
  return (
    <main className="flex flex-col items-center gap-8">
      <h1 className="text-3xl font-bold text-yellow-500">Sorteio Online</h1>
      
      {/* Aqui a roleta vai aparecer */}
      <Roleta />
      
    </main>
  );
}