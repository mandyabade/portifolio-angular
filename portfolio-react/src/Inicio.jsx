
import { useEffect, useState } from 'react';
import API from './api.js';
import CardProjeto from './CardProjeto';
import Catalogo from './Catalogo';
import Contato from './Contato';

function Inicio() {
    const [projetos, setProjetos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    async function buscarProjetos() {
        try {
            const resposta = await fetch(API + '/api/projetos');

            if (!resposta.ok) {
                throw new Error('A API respondeu ' + resposta.status);
            }

            const dados = await resposta.json();
            setProjetos(dados);
        } catch (falha) {
            setErro('Não deu para carregar os projetos: ' + falha.message);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        buscarProjetos();
    }, []);

    return (
        <>
            <section className="projetos">
                <h2>Projetos</h2>

                {carregando && <p>Carregando projetos...</p>}

                {erro && <p className="erro">{erro}</p>}

                {!carregando && !erro && projetos.length === 0 && (
                    <p>Nenhum projeto publicado ainda.</p>
                )}

                <div className="cards">
                    {projetos.map((projeto) => (
                        <CardProjeto
                            key={projeto.id}
                            projeto={projeto}
                        />
                    ))}
                </div>
            </section>

            <Catalogo />

            <Contato />
        </>
    );
}

export default Inicio;
