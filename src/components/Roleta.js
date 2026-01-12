'use client';
import { useState } from 'react';
import Image from 'next/image'; // Import necessário para a logo
import { supabase } from '@/lib/supabase'; 

export default function Roleta() {
  // --- CONFIGURAÇÃO DOS PRÊMIOS ---
  const premios = [
    "Máscara de Colágeno",          // Fatia 1
    "1 sessão de ledterapia",       // Fatia 2
    "Tente outra vez",              // Fatia 3 (Chance Extra)
    "1 curso gratuito",             // Fatia 4
    "Não foi desta vez",            // Fatia 5 (Fim de jogo)
    "1 curso gratuito",             // Fatia 6
    "Indique 3 amigos e ganhe um peeling", // Fatia 7
    "Tente Outra Vez",              // Fatia 8 (Chance Extra)
    "50 salgados de festa",         // Fatia 9
    "Não foi desta vez"             // Fatia 10 (Fim de jogo)
  ];

  // --- ESTADOS ---
  const [etapa, setEtapa] = useState('cadastro'); 
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  
  const [girando, setGirando] = useState(false);
  const [rotacao, setRotacao] = useState(0);
  const [premio, setPremio] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [chanceExtra, setChanceExtra] = useState(false);

  // --- FUNÇÕES LÓGICAS ---
  const iniciarJogo = () => {
    if (!nome || !telefone) {
      alert("Por favor, preencha seu nome e whatsapp!");
      return;
    }
    setEtapa('jogo');
  };

  const salvarResultado = async (premioGanho) => {
    try {
      setSalvando(true);
      const { data, error } = await supabase
        .from('participacoes') 
        .insert([{ nome_cliente: nome, contacto: telefone, premio_ganho: premioGanho }]);

      if (error) throw error;
    } catch (error) {
      console.error('Erro:', error.message);
      if (error.message.includes('duplicate key') || error.message.includes('unique constraint')) {
        alert("Ops! Este número já participou. Não é permitido jogar duas vezes.");
      }
    } finally {
      setSalvando(false);
    }
  };

  const girar = () => {
    if (girando) return;
    setGirando(true);
    setPremio(null);
    setChanceExtra(false);

    const voltas = 360 * (Math.floor(Math.random() * 5) + 5); 
    const aleatorio = Math.floor(Math.random() * 360);
    const novaRotacao = rotacao + voltas + aleatorio;
    setRotacao(novaRotacao);

    setTimeout(() => {
      setGirando(false);
      calcularVencedor(novaRotacao);
    }, 5000);
  };

  const calcularVencedor = (graus) => {
    const fatias = 10; 
    const grausPorFatia = 360 / fatias;
    const anguloFinal = graus % 360;
    const index = Math.floor(((360 - anguloFinal) + (grausPorFatia / 2)) / grausPorFatia) % fatias;
    
    const resultado = premios[index];
    setPremio(resultado);

    // --- CORREÇÃO DA LÓGICA 1: Apenas "Tente outra vez" dá chance extra ---
    // Se cair em "Não foi desta vez", ele cai no 'else', salva e bloqueia o botão.
    if (resultado.toLowerCase().includes("tente outra vez")) {
        setChanceExtra(true);
        // Não salva no banco para permitir nova tentativa
    } else {
        salvarResultado(resultado);
    }
  };

  // --- RENDERIZAÇÃO DA TELA ---
  return (
    // --- CORREÇÃO 3: Fundo VIVO e w-full para evitar faixa branca ---
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-gradient-to-br from-blue-900 via-indigo-800 to-blue-900 py-10 px-4">
      
      {/* --- ÁREA DO CABEÇALHO COM LOGO --- */}
      <div className="flex flex-col items-center gap-4 mb-8 w-full max-w-3xl text-center">
          <h1 className="text-3xl md:text-4xl font-serif text-white drop-shadow-lg">Sorteio Online</h1>
          
          {/* LOGO DA ORGANIZAÇÃO */}
          <div className="relative w-full max-w-[350px] h-auto my-2 filter drop-shadow-xl">
             <Image 
                src="/logo-org.png" // Certifique-se que o nome está correto na pasta public
                alt="Logo da Organização"
                width={850} 
                height={350} 
                className="object-contain w-full h-auto mx-auto rounded-lg"
                priority 
             />
          </div>
          
          <h2 className="text-2xl md:text-3xl font-serif text-white drop-shadow-md">Participe e Ganhe!</h2>
      </div>

      {/* --- ETAPA 1: CADASTRO --- */}
      {etapa === 'cadastro' && (
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md flex flex-col gap-6 animate-fade-in-up border-4 border-blue-500/50">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Identifique-se</h2>
            <p className="text-slate-500">Preencha para liberar a roleta</p>
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-slate-700">Seu Nome</label>
            <input type="text" placeholder="Ex: Maria Silva" className="p-3 border-2 border-slate-200 rounded-lg focus:border-blue-600 outline-none text-slate-800" value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-semibold text-slate-700">Seu Whatsapp</label>
            <input type="tel" placeholder="Ex: 21999999999" className="p-3 border-2 border-slate-200 rounded-lg focus:border-blue-600 outline-none text-slate-800" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
          </div>
          <button onClick={iniciarJogo} className="mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl text-lg transition shadow-lg transform active:scale-95 bg-gradient-to-r from-blue-600 to-indigo-600">
            LIBERAR ROLETA →
          </button>
        </div>
      )}

      {/* --- ETAPA 2: JOGO --- */}
      {etapa === 'jogo' && (
        <div className="flex flex-col items-center gap-8 animate-fade-in w-full max-w-2xl">
          <p className="text-white text-xl text-center drop-shadow">
            Boa sorte, <span className="font-bold text-yellow-300">{nome}</span>!
          </p>

          <div className="relative w-[300px] h-[300px] md:w-[450px] md:h-[450px]">
            
            {/* SETA INDICADORA */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-20">
              <div className="w-0 h-0 
                border-l-[25px] border-l-transparent 
                border-r-[25px] border-r-transparent 
                /* CORREÇÃO 2: FORÇANDO AZUL VIVO NA SETA */
                border-t-[50px] border-t-blue-600 drop-shadow-xl">
              </div>
            </div>

            {/* IMAGEM DA ROLETA */}
            <img 
              src="/roleta.png" 
              alt="Roleta"
              className="w-full h-full object-contain rounded-full shadow-2xl border-4 border-blue-400/50 bg-white" 
              style={{ transform: `rotate(${rotacao}deg)`, transition: 'transform 5s cubic-bezier(0.25, 0.1, 0.25, 1)' }}
            />
          </div>

          {/* ÁREA DE MENSAGENS E BOTÃO */}
          <div className="min-h-[100px] flex flex-col items-center justify-center w-full px-4 text-center gap-4">
            {chanceExtra && !girando && (
                <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 p-4 rounded shadow-lg animate-pulse">
                    <p className="font-bold text-lg">Quase!</p>
                    <p>Você caiu em uma casa de "Tente Novamente". Gire mais uma vez!</p>
                </div>
            )}
            
            {/* Mensagem para prêmios normais OU "Não foi desta vez" */}
            {premio && !chanceExtra && (
                <div className={`p-4 rounded shadow-lg animate-bounce border-l-4 ${premio.includes("Não foi") ? "bg-gray-100 border-gray-500 text-gray-700" : "bg-green-100 border-green-500 text-green-900"}`}>
                    <p className="font-bold text-xl">{premio.includes("Não foi") ? "Que pena!" : "PARABÉNS!"}</p>
                    <p className="text-2xl">{premio.includes("Não foi") ? premio : <span>Você ganhou: <strong>{premio}</strong></span>}</p>
                </div>
            )}

            <button 
                onClick={girar} 
                // O botão bloqueia se tiver prêmio E NÃO for chance extra
                disabled={girando || salvando || (premio && !chanceExtra)}
                className={`
                    px-12 py-4 rounded-full text-xl font-bold uppercase tracking-widest shadow-2xl transition-all transform z-30
                    ${(girando || salvando) ? 'bg-gray-600 text-gray-400 scale-95 cursor-not-allowed' : ''}
                    ${(premio && !chanceExtra) ? 'bg-gray-600 text-gray-300 cursor-default scale-95' : ''}
                    ${(!premio || chanceExtra) && !girando ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:scale-105 hover:shadow-blue-500/50 border-2 border-blue-300' : ''}
                `}
            >
                {girando ? 'Girando...' : salvando ? 'Registrando...' : chanceExtra ? 'GIRAR DE NOVO!' : (premio && !chanceExtra ? 'FIM DE JOGO' : 'GIRAR AGORA!')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}