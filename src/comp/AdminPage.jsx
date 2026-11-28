import { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, getDocs, deleteDoc, doc, onSnapshot } from 'firebase/firestore';

import { db, auth } from '../firebase';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('adaugaMaterial');

  const [titlu, setTitlu] = useState('');
  const [descriere, setDescriere] = useState('');
  const [linkCoperta, setLinkCoperta] = useState('');
  const [linkResursa, setLinkResursa] = useState('');
  const [categorie, setCategorie] = useState('Sfaturi');
  const [isPremium, setIsPremium] = useState(false);
  const [mesaj, setMesaj] = useState('');
  const [evenimentTitlu, setEvenimentTitlu] = useState('');
  const [evenimentDescriere, setEvenimentDescriere] = useState('');
  const [dataEveniment, setDataEveniment] = useState('');
  const [oraEveniment, setOraEveniment] = useState('');
  const [locatie, setLocatie] = useState('');
  const [linkImagine, setLinkImagine] = useState('');

  const [resurseExistente, setResurseExistente] = useState([]);
  const [loadingLista, setLoadingLista] = useState(false);

  const incarcaResursele = async () => {
    try {
      setLoadingLista(true);
      const querySnapshot = await getDocs(collection(db, 'resurse'));
      const lista = querySnapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
      lista.sort((a, b) => (b.dataAdaugarii?.toMillis() ?? 0) - (a.dataAdaugarii?.toMillis() ?? 0));
      setResurseExistente(lista);
    } catch (error) {
      console.error("Eroare la încărcarea listei din admin:", error);
    } finally {
      setLoadingLista(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'lista') {
      incarcaResursele();
    }
  }, [activeTab]);

  const handleStergeResursa = async (id, titluResursa) => {
    if (window.confirm(`Ești sigur că vrei să ștergi definitiv materialul: "${titluResursa}"?`)) {
      try {
        await deleteDoc(doc(db, 'resurse', id));
        incarcaResursele();
      } catch (error) {
        console.error("Eroare la ștergerea resursei:", error);
        alert("A apărut o eroare la ștergere.");
      }
    }
  };

  const handleAdaugaMaterial = async (e) => {
    e.preventDefault();
    setMesaj('Se publică materialul...');

    try {
      await addDoc(collection(db, 'resurse'), {
        titlu,
        descriere,
        linkCoperta,
        linkResursa,
        categorie,
        isPremium,
        dataAdaugarii: serverTimestamp()
      });

      setTitlu(''); setDescriere(''); setLinkCoperta(''); setLinkResursa('');
      setCategorie('Sfaturi'); setIsPremium(false);
      setMesaj('Material publicat cu succes.');
    } catch (error) {
      console.error("Eroare la publicarea resursei:", {
        code: error?.code,
        message: error?.message,
        email: auth.currentUser?.email,
        uid: auth.currentUser?.uid,
      });

      if (error?.code === 'permission-denied') {
        setMesaj('Eroare: Firebase a refuzat scrierea. Verifică să fii conectat cu admin@darulanimalelor.ro și să fie publicate regulile în proiectul darul-animalelor.');
      } else {
        setMesaj(`Eroare la adăugare (${error?.code || 'necunoscută'}). Verifică consola browserului.`);
      }
    }
  };

  const handleAdaugaEveniment = async (e) => {
    e.preventDefault();
    setMesaj('Se salvează evenimentul...');
    try {
      await addDoc(collection(db, 'evenimente'), {
        titlu: evenimentTitlu.trim(),
        descriere: evenimentDescriere.trim(),
        dataEveniment,
        oraEveniment,
        locatie: locatie.trim(),
        linkImagine: linkImagine.trim(),
        creatLa: serverTimestamp(),
      });
      setEvenimentTitlu(''); setEvenimentDescriere(''); setDataEveniment(''); setOraEveniment(''); setLocatie(''); setLinkImagine('');
      setMesaj('Eveniment publicat cu succes.');
    } catch (error) {
      console.error('Eroare la publicarea evenimentului:', error);
      setMesaj(`Eroare la adăugarea evenimentului (${error?.code || 'necunoscută'}).`);
    }
  };

  const inputStyle = "w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl outline-none transition-all duration-200 focus:border-customGreen focus:bg-white focus:ring-4 focus:ring-customGreen/10 text-sm text-gray-800 placeholder-gray-400";

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex font-sans text-gray-900 antialiased">

      <div className="w-64 bg-white border-r border-gray-100 p-6 flex flex-col gap-2 shadow-[4px_0_24px_rgba(0,0,0,0.01)] shrink-0">
        <div className="px-4 py-3 mb-6">
          <span className="text-xs font-bold tracking-[0.2em] text-gray-400 uppercase">Control Panel</span>
          <h2 className="text-xl font-extrabold text-gray-900 tracking-tight mt-1">DARUL ANIMALELOR</h2>
        </div>

        <button
          onClick={() => setActiveTab('lista')}
          className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
            activeTab === 'lista'
              ? 'bg-customGreen text-white shadow-md shadow-customGreen/10'
              : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
          }`}
        >
          <span>📁</span> Lista Materiale
        </button>

        <button
          onClick={() => setActiveTab('adaugaMaterial')}
          className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
            activeTab === 'adaugaMaterial'
              ? 'bg-customGreen text-white shadow-md shadow-customGreen/10'
              : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
          }`}
        >
          <span>✨</span> Adaugă Material
        </button>

        <button
          onClick={() => setActiveTab('adaugaEveniment')}
          className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
            activeTab === 'adaugaEveniment'
              ? 'bg-customGreen text-white shadow-md shadow-customGreen/10'
              : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
          }`}
        >
          <span>📅</span> Creare Eveniment
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('listaEvenimente')}
          aria-pressed={activeTab === 'listaEvenimente'}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold ${
            activeTab === 'listaEvenimente'
              ? 'bg-customGreen text-white'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <span aria-hidden="true">📋</span> Lista Evenimente
        </button>
      </div>

      <div className="flex-1 bg-[#F9FBF8]/40 p-10 overflow-y-auto">

        {activeTab === 'lista' && (
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Materiale Publicate</h1>
              <p className="text-sm text-gray-500 mt-1">Gestionează și modifică resursele active de pe platformă.</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] overflow-hidden">
                {loadingLista ? (
                  <p className="text-gray-400 text-sm font-medium p-8 text-center animate-pulse">Se încarcă resursele din Cloud...</p>
                ) : resurseExistente.length === 0 ? (
                  <p className="text-gray-400 text-sm font-medium p-8 text-center">Nu ai publicat niciun material până acum.</p>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {resurseExistente.map((item) => (
                      <div key={item.id} className="p-5 flex items-center justify-between gap-6 hover:bg-gray-50/80 transition-colors duration-150">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-green-50 text-customGreen rounded-full">
                              {item.categorie}
                            </span>
                            {item.isPremium && (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-amber-50 text-amber-600 rounded-full flex items-center gap-1">
                                <span>🔒</span> Premium
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-bold text-gray-900 tracking-tight truncate">{item.titlu}</h4>
                        </div>

                        <button
                          onClick={() => handleStergeResursa(item.id, item.titlu)}
                          className="px-4 py-2 bg-red-50 hover:bg-red-500 text-red-600 hover:text-white rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 shadow-sm shadow-red-50/50"
                        >
                          Șterge
                        </button>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          </div>
        )}

        {activeTab === 'adaugaMaterial' && (
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Încărcare Material Nou</h1>
              <p className="text-sm text-gray-500 mt-1">Creează articole, protocoale sau resurse video direct în baza de date.</p>
            </div>

            {mesaj && (
              <div className={`p-4 mb-6 rounded-2xl text-sm font-semibold border transition-all duration-200 ${
                mesaj.includes('✅')
                  ? 'bg-green-50 border-green-100 text-green-800'
                  : 'bg-gray-50 border-gray-100 text-gray-700 animate-pulse'
              }`}>
                {mesaj}
              </div>
            )}

            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)]">
              <form onSubmit={handleAdaugaMaterial} className="space-y-6">

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Titlu Resursă</label>
                  <input type="text" placeholder="Ex: Ghid de nutriție pediatrică felină" value={titlu} onChange={e => setTitlu(e.target.value)} required className={inputStyle} />
                </div>

                <div className="flex gap-4">
                  <div className="w-1/2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Categorie</label>
                    <select value={categorie} onChange={e => setCategorie(e.target.value)} className={`${inputStyle} appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%239CA3AF%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:0.65rem_auto] bg-[right_1.25rem_center] bg-no-repeat`}>
                      <option value="Sfaturi">Sfaturi / Articol</option>
                      <option value="Protocoale">Protocol Medical</option>
                      <option value="Video">Video</option>
                    </select>
                  </div>

                  <div className="w-1/2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Nivel Acces</label>
                    <select value={isPremium ? "Premium" : "Public"} onChange={e => setIsPremium(e.target.value === "Premium")} className={`${inputStyle} appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%239CA3AF%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:0.65rem_auto] bg-[right_1.25rem_center] bg-no-repeat`}>
                      <option value="Public">Acces Public (Gratuit)</option>
                      <option value="Premium">Acces Premium (🔒 Abonați)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">URL Imagine Copertă</label>
                  <input type="url" placeholder="https://images.unsplash.com/... sau link Imgur/Postimages" value={linkCoperta} onChange={e => setLinkCoperta(e.target.value)} className={inputStyle} />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">URL Resursă Externă</label>
                  <input type="url" placeholder="Link YouTube (Video nelistat) sau link Google Drive securizat" value={linkResursa} onChange={e => setLinkResursa(e.target.value)} className={inputStyle} />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Conținut / Descriere detaliată</label>
                  <textarea placeholder="Scrie aici conținutul nativ al materialului sau detaliile..." value={descriere} onChange={e => setDescriere(e.target.value)} required className={`${inputStyle} min-h-[160px] resize-y`} />
                </div>

                <div className="pt-2">
                  <button type="submit" className="w-full sm:w-auto px-8 py-3.5 bg-customGreen text-white font-bold rounded-xl hover:-translate-y-0.5 transition-all duration-200 shadow-md shadow-customGreen/10 active:translate-y-0 cursor-pointer text-sm">
                    Publică Materialul
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'adaugaEveniment' && (
          <div className="max-w-3xl mx-auto">
            <div className="mb-8"><h1 className="text-3xl font-black text-gray-900 tracking-tight">Creare Eveniment Nou</h1><p className="text-sm text-gray-500 mt-1">Publică un eveniment care va apărea pe pagina principală.</p></div>
            {mesaj && <div className="p-4 mb-6 rounded-2xl text-sm font-semibold bg-green-50 border border-green-100 text-green-800">{mesaj}</div>}
            <form onSubmit={handleAdaugaEveniment} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div><label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Titlu eveniment</label><input required value={evenimentTitlu} onChange={(e) => setEvenimentTitlu(e.target.value)} className={inputStyle} placeholder="Ex: Seminar de îngrijire" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Data</label><input required type="date" value={dataEveniment} onChange={(e) => setDataEveniment(e.target.value)} className={inputStyle} /></div><div><label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Ora</label><input required type="time" value={oraEveniment} onChange={(e) => setOraEveniment(e.target.value)} className={inputStyle} /></div></div>
              <div><label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Locație</label><input required value={locatie} onChange={(e) => setLocatie(e.target.value)} className={inputStyle} placeholder="Online sau adresă" /></div>
              <div><label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">URL imagine</label><input type="url" value={linkImagine} onChange={(e) => setLinkImagine(e.target.value)} className={inputStyle} placeholder="https://..." /></div>
              <div><label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Descriere</label><textarea required value={evenimentDescriere} onChange={(e) => setEvenimentDescriere(e.target.value)} className={`${inputStyle} min-h-[140px] resize-y`} /></div>
              <button type="submit" className="w-full sm:w-auto px-8 py-3.5 bg-customGreen text-white font-bold rounded-xl hover:-translate-y-0.5 transition">Publică evenimentul</button>

              
            </form>
          </div>
        )}
        {activeTab === 'listaEvenimente' && (
          <div className="mx-auto max-w-3xl">
            <ListaEvenimente />
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminPage;

function ListaEvenimente() {
  const [evenimente, setEvenimente] = useState(null);
  const [eroare, setEroare] = useState('');
  const [inStergere, setInStergere] = useState(null);

  useEffect(() => {
    return onSnapshot(
      collection(db, 'evenimente'),
      (snapshot) => {
        setEvenimente(snapshot.docs.map((eventDoc) => ({
          ...eventDoc.data(),
          id: eventDoc.id,
        })));
      },
      (error) => {
        console.error('Eroare la încărcarea evenimentelor:', error);
        setEvenimente([]);
        setEroare('Nu am putut încărca evenimentele.');
      },
    );
  }, []);

  async function stergeEveniment({ id, titlu }) {
    if (!window.confirm(`Ștergi definitiv evenimentul „${titlu}”?`)) return;

    setInStergere(id);
    setEroare('');
    try {
      await deleteDoc(doc(db, 'evenimente', id));
    } catch (error) {
      setEroare(error.code === 'permission-denied'
        ? 'Regulile Firestore nu permit încă ștergerea evenimentelor.'
        : 'Nu am putut șterge evenimentul.');
    } finally {
      setInStergere(null);
    }
  }

  return (
    <section className="mt-8 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-bold">Evenimente publicate</h2>
      {eroare && <p role="alert" className="mb-4 text-sm text-red-700">{eroare}</p>}
      {evenimente === null && <p>Se încarcă evenimentele...</p>}
      {!eroare && evenimente?.length === 0 && <p>Nu sunt evenimente publicate.</p>}

      <ul className="divide-y divide-gray-100">
        {evenimente?.map((eveniment) => (
          <li key={eveniment.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="font-semibold">{eveniment.titlu}</p>
              <p className="text-sm text-gray-500">
                {[eveniment.dataEveniment, eveniment.oraEveniment, eveniment.locatie]
                  .filter((value) => typeof value === 'string' && value)
                  .join(' · ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => stergeEveniment(eveniment)}
              disabled={inStergere !== null}
              className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
              {inStergere === eveniment.id ? 'Se șterge...' : 'Șterge'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}