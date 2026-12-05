
import { useEffect, useState } from 'react';
import API from './api.js';

function Catalogo() {
    const [tecnologias, setTecnologias] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [usandoReserva, setUsandoReserva] = useState(false);

    async function buscarTecnologias() {
        try {
            const resposta = await fetch(API + '/api/tecnologias');

            if (!resposta.ok) {
                throw new Error('A API respondeu ' + resposta.status);
            }

            const dados = await resposta.json();

            if (!Array.isArray(dados)) {
                throw new Error('Resposta inválida da API.');
            }

            setTecnologias(dados);
        } catch {
            try {
                const respostaReserva = await fetch(
                    `${import.meta.env.BASE_URL}tecnologias-reserva.json`
                );

                if (!respostaReserva.ok) {
                    throw new Error('Arquivo de reserva não encontrado.');
                }

                const dadosReserva = await respostaReserva.json();

                if (!Array.isArray(dadosReserva)) {
                    throw new Error('Arquivo de reserva inválido.');
                }

                setTecnologias(dadosReserva);
                setUsandoReserva(true);
            } catch {
                setErro('Não foi possível carregar as tecnologias. Tente novamente mais tarde.');
            }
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

            {usandoReserva && (
                <p className="aviso">
                    A API está indisponível. Exibindo uma cópia de reserva das tecnologias.
                </p>
            )}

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
