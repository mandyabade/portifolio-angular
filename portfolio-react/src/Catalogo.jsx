
import { useEffect, useState } from 'react';
import API from './api.js';

function Catalogo() {
    const [tecnologias, setTecnologias] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    async function buscarTecnologias() {
        try {
            const resposta = await fetch(API + '/api/tecnologias');

            if (!resposta.ok) {
                throw new Error('A API respondeu ' + resposta.status);
            }

            const dados = await resposta.json();
            setTecnologias(dados);
        } catch (falha) {
            setErro('Não foi possível carregar as tecnologias: ' + falha.message);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        buscarTecnologias();
    }, []);

    return (
        <section className="catalogo">
            <h2>Catálogo de tecnologias</h2>

            {carregando && <p>Carregando tecnologias...</p>}

            {erro && <p className="erro">{erro}</p>}

            {!carregando && !erro && tecnologias.length === 0 && (
                <p>Nenhuma tecnologia cadastrada.</p>
            )}

            <div className="cards">
                {tecnologias.map((tecnologia) => (
                    <article className="card" key={tecnologia.id}>
                        <h3>{tecnologia.nome}</h3>
                        <p className="meta">{tecnologia.categoria}</p>
                        <p>{tecnologia.descricao}</p>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default Catalogo;
