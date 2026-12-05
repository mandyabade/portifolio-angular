
import { useEffect, useState } from 'react';
import API from './api.js';
import CardProjeto from './CardProjeto';
import Catalogo from './Catalogo';
import Contato from './Contato';

function Inicio() {
    const [projetos, setProjetos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [usandoReserva, setUsandoReserva] = useState(false);

    async function buscarProjetos() {
        try {
            const resposta = await fetch(API + '/api/projetos');

            if (!resposta.ok) {
                throw new Error('A API respondeu ' + resposta.status);
            }

            const dados = await resposta.json();

            if (!Array.isArray(dados)) {
                throw new Error('Resposta inválida da API.');
            }

            setProjetos(dados);
        } catch {
            try {
                const respostaReserva = await fetch(
                    `${import.meta.env.BASE_URL}projetos-reserva.json`
                );

                if (!respostaReserva.ok) {
                    throw new Error('Arquivo de reserva não encontrado.');
                }

                const dadosReserva = await respostaReserva.json();

                if (!Array.isArray(dadosReserva)) {
                    throw new Error('Arquivo de reserva inválido.');
                }

                setProjetos(dadosReserva);
                setUsandoReserva(true);
            } catch {
                setErro('Não foi possível carregar os projetos. Tente novamente mais tarde.');
            }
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

                {usandoReserva && (
                    <p className="aviso">
                        A API está indisponível. Exibindo uma cópia de reserva dos projetos.
                    </p>
                )}

                {erro && <p className="erro">{erro}</p>}

                {!carregando && !erro && projetos.length === 0 && (
                    <p>Nenhum projeto publicado ainda.</p>
                )}

                <div className="cards">
                    {projetos.map((projeto) => (
                        <CardProjeto key={projeto.id} projeto={projeto} />
                    ))}
                </div>
            </section>

            <Catalogo />
            <Contato />
        </>
    );
}

export default Inicio;
