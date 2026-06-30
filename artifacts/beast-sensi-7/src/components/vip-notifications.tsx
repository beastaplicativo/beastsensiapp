import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAMES = [
  // Nombres reales brasileños
  "Lucas Ferreira", "João Silva", "Matheus Costa", "Gabriel Souza", "Pedro Alves",
  "Rafael Martins", "Bruno Ribeiro", "Felipe Gomes", "Thiago Barbosa", "Gustavo Carvalho",
  "Eduardo Rocha", "Vinícius Teixeira", "Diego Fernandes", "André Lopes", "Carlos Henrique",
  "Rodrigo Nascimento", "Leandro Cardoso", "Fábio Pereira", "Kaique Monteiro", "Renato Pinto",
  "Henrique Azevedo", "Igor Cavalcante", "Murilo Correia", "Caio Duarte", "Otávio Moreira",
  "Welisson Lima", "Danilo Freitas", "Everton Nunes", "Júnior Macedo", "Weverton Santos",
  "Alan Borges", "Patrick Andrade", "Douglas Cunha", "Jonathan Araújo", "Marcelo Campos",
  "Luan Ramos", "Nathan Sousa", "Yuri Batista", "Samuel Oliveira", "Victor Hugo",
  "Kevin Almeida", "Bryan Melo", "Ryan Costa", "Cauã Santana", "Theo Queiroz",
  "Arthur Lima", "Enzo Carvalho", "Bernardo Farias", "Lorenzo Rocha", "Miguel Bastos",
  // Gamer brasileño
  "LxcasFF", "Jvnnzin", "MatheusX7", "Gbrlzin", "PdrinX",
  "RafinhaFF", "BruninOP", "FelipeXit", "Thiagx_7", "GustaFF",
  "EduzinX", "ViniX777", "DiegoxFF", "Andrezin", "Carl0sFF",
  "Rdrgzin", "Ldrinzin", "Fbinzin", "Kaiqzin", "Renatozin",
  "Henriqzin", "Igorzin", "Murilozin", "Caiozin", "Otavzin",
  "WellxFF", "Danlzin", "EverFF", "JuniorX7", "WeverFF",
  "Alanzin", "PatrickFF", "Douglzin", "Jonzin", "Marclzin",
  "LuanzinFF", "NathanX", "YuriFF", "Samuзin", "VictorFF",
  "KevinzinFF", "BryanOP", "RyanX7", "Cauazin", "TheozinFF",
  "ArthurFF", "EnzoX", "Bernzin", "Lorenzin", "MiguelFF",
  // Tryhard / pro
  "TropaDoLxcas", "Jvnn.FF", "MatheusRush", "GbrlKiller", "PdrinXit",
  "RafinhaRush", "BruninDemon", "FelipeGhost", "ThiagoXtreme", "GustaRush",
  "EduzinKill", "ViniFavelado", "DiegoxRush", "AndrezinPro", "Carl0sX",
  "RdrgzKill", "LdrinRush", "FbiDemon", "KaiqGhost", "RenatoPro",
  "HenriXtreme", "IgorKiller", "MuriRush", "CaioDemon", "OtavKill",
  "WellRush", "DanlKiller", "EverDemon", "JuniorRush", "WeverGhost",
  "AlanKill", "PatrickRush", "DougXtreme", "JonKiller", "MarclDemon",
  "LuanRush", "NathanKill", "YuriDemon", "SamuGhost", "VictorPro",
  "KevinKill", "BryanRush", "RyanDemon", "CauaGhost", "TheoPro",
  "ArthurKill", "EnzoRush", "BernDemon", "LorePro", "MiguelKill",
  // Free Fire Brasil con símbolos
  "LxcasㅤFF", "Jvnnzinツ", "Matheus乂", "Gbrl么", "Pdrin亗",
  "Rafinhaツ", "Brunin亗", "Felipe乂", "Thiagoツ", "Gusta么",
  "Eduzin亗", "Viniツ", "Diegox乂", "Andrezin么", "Carl0s亗",
  "Rdrgz乂", "Ldrinツ", "Fbi么", "Kaiq亗", "Renatoツ",
  "Henriq乂", "Igor么", "Murilo亗", "Caioツ", "Otav乂",
  "Wellツ", "Danl么", "Ever亗", "Juniorツ", "Wever乂",
  "Alanツ", "Patrick么", "Doug亗", "Jonツ", "Marcl乂",
  "Luanツ", "Nathan么", "Yuri亗", "Samuツ", "Victor乂",
  "Kevinツ", "Bryan么", "Ryan亗", "Cauaツ", "Theo乂",
  "Arthurツ", "Enzo么", "Bern亗", "Lore乂", "Miguelツ",
];

function randomName() {
  return NAMES[Math.floor(Math.random() * NAMES.length)];
}

const MESSAGES = [
  (name: string) => `${name} se convirtió en VIP`,
  (name: string) => `${name} acaba de activar VIP`,
  (name: string) => `${name} se unió a VIP Beast Sensi`,
  (name: string) => `${name} compró acceso VIP`,
  (name: string) => `${name} activó su clave VIP`,
  (name: string) => `${name} se hizo VIP ahora mismo`,
  (name: string) => `${name} ya es miembro VIP`,
  (name: string) => `${name} se unió a los mejores — VIP`,
  (name: string) => `${name} desbloqueó el acceso VIP`,
  (name: string) => `${name} entró al equipo VIP`,
];

interface Notif {
  id: number;
  text: string;
}

function randomInterval() {
  return 60_000 + Math.random() * 120_000;
}

export function VipNotifications() {
  const [notif, setNotif] = useState<Notif | null>(null);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const show = () => {
      const name = randomName();
      const msgFn = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
      const id = Date.now();
      setNotif({ id, text: msgFn(name) });

      setTimeout(() => {
        setNotif(prev => (prev?.id === id ? null : prev));
      }, 5000);

      timeoutId = setTimeout(show, randomInterval());
    };

    const initialDelay = 8000 + Math.random() * 7000;
    timeoutId = setTimeout(show, initialDelay);

    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className="fixed top-4 right-3 z-50 pointer-events-none">
      <AnimatePresence>
        {notif && (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, y: -30, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            style={{
              background: "linear-gradient(135deg, #1a1000 0%, #2d1f00 50%, #1a1000 100%)",
              border: "1px solid #b8860b",
              boxShadow: "0 0 0 1px rgba(255,200,50,0.15), 0 6px 32px rgba(180,130,0,0.45), 0 0 16px rgba(255,180,0,0.2)",
            }}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl max-w-[280px]"
          >
            {/* Icono dorado */}
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-base"
              style={{
                background: "linear-gradient(135deg, #f5a623 0%, #f7c948 50%, #c8860a 100%)",
                boxShadow: "0 0 10px rgba(245,166,35,0.6)",
              }}
            >
              👑
            </div>

            {/* Texto */}
            <div className="flex flex-col gap-0.5 min-w-0">
              <span
                className="text-[9px] font-bold uppercase tracking-widest"
                style={{ color: "#f7c948", letterSpacing: "0.12em" }}
              >
                Nuevo VIP
              </span>
              <span className="text-[11px] font-semibold text-white leading-tight truncate">
                {notif.text}
              </span>
            </div>

            {/* Brillo lateral */}
            <div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{
                background: "linear-gradient(90deg, transparent 60%, rgba(255,200,50,0.06) 100%)",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
