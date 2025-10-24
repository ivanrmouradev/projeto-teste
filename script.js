// Mapeamento de cores para os tipos
const TYPE_COLORS = {
    normal: '#A8A77A', fire: '#EE8130', water: '#6390F0', electric: '#F7D02C',
    grass: '#7AC74C', ice: '#96D9D6', fighting: '#C22E28', poison: '#A33EA1',
    ground: '#E2BF65', flying: '#A98FF3', psychic: '#F95587', bug: '#A6B91A',
    rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC', steel: '#B7B7CE',
    fairy: '#D685AD', dark: '#705746', unknown: '#68A090', shadow: '#4E4452'
};

const API_BASE_URL = 'https://pokeapi.co/api/v2/';
const INITIAL_POKEMON_LIMIT = 20; // Limita o carregamento inicial aos primeiros 20

const listElement = document.getElementById('pokemon-list');
const detailsElement = document.getElementById('pokemon-details');
const loadMoreBtn = document.getElementById('load-more-btn');
const searchInput = document.getElementById('search-input');
const typeFilterSelect = document.getElementById('type-filter');

// Oculta elementos que não serão usados nesta versão simplificada
typeFilterSelect.style.display = 'none';
searchInput.style.display = 'none';

// Variável para a próxima página (para paginação básica)
let nextPokemonUrl = `${API_BASE_URL}pokemon?limit=${INITIAL_POKEMON_LIMIT}`;

// --- Funções de Utilitário ---

/** Converte a primeira letra de uma string para maiúscula. */
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Obtém a URL da imagem oficial (maior qualidade). */
const getOfficialImageUrl = (id) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

/** Cria o badge de tipo com cor. */
const createTypeBadge = (typeName) => {
    const color = TYPE_COLORS[typeName] || TYPE_COLORS['unknown'];
    return `<span class="type-badge" style="background-color: ${color};">${capitalize(typeName)}</span>`;
};


// --- Funções de API e Renderização ---

/** * 1. Busca os detalhes de um único Pokémon usando sua URL.
 * Essa função demonstra o consumo da API para *detalhes*.
 */
async function fetchPokemonDetails(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Erro ao buscar detalhes do Pokémon.');
    return response.json();
}

/** * 2. Renderiza um item na lista lateral. 
 * Adiciona um evento de clique para buscar e exibir os detalhes.
 */
function renderListItem(pokemonUrl, name, id) {
    const listItem = document.createElement('li');
    listItem.className = 'pokemon-list-item';
    
    listItem.innerHTML = `
        <img src="${getOfficialImageUrl(id)}" alt="${name}" width="50" height="50">
        <div>
            <h3>${capitalize(name)}</h3>
            <span>#${id}</span>
        </div>
    `;
    
    // Adiciona evento: ao clicar, busca os detalhes e exibe
    listItem.addEventListener('click', async () => {
        try {
            detailsElement.innerHTML = '<p class="loading-message">Carregando detalhes...</p>';
            
            // Remove destaque do item anterior e adiciona ao atual
            document.querySelectorAll('.pokemon-list-item').forEach(item => item.classList.remove('active'));
            listItem.classList.add('active');

            const details = await fetchPokemonDetails(pokemonUrl);
            showPokemonDetails(details);
        } catch (error) {
            console.error("Erro ao exibir detalhes:", error);
            detailsElement.innerHTML = `<p class="loading-message" style="color: ${TYPE_COLORS['fire']};">Erro ao carregar os detalhes.</p>`;
        }
    });

    listElement.appendChild(listItem);
}

/** * 3. Carrega a lista inicial (ou a próxima página) de Pokémon.
 * Essa função demonstra o consumo da API para a *lista*.
 */
async function loadPokemonList() {
    if (!nextPokemonUrl) {
        loadMoreBtn.style.display = 'none';
        return;
    }

    try {
        loadMoreBtn.disabled = true;
        loadMoreBtn.textContent = 'Carregando...';

        // Passo 1: Fazer a requisição para obter a lista (primeira chamada à API)
        const response = await fetch(nextPokemonUrl);
        if (!response.ok) throw new Error('Erro ao carregar lista de Pokémon.');

        const data = await response.json();
        nextPokemonUrl = data.next; // Atualiza a URL para a próxima carga (paginação)

        // Passo 2: Processar cada Pokémon retornado e renderizar
        data.results.forEach((p, index) => {
            // O ID é o último elemento da URL (ex: /pokemon/1/)
            const idMatch = p.url.match(/\/(\d+)\/$/);
            const id = idMatch ? idMatch[1] : index + 1;
            
            renderListItem(p.url, p.name, id);
        });
        
        // Exibe o primeiro Pokémon carregado automaticamente
        if (listElement.children.length === INITIAL_POKEMON_LIMIT) {
             listElement.children[0].click();
        }
        
    } catch (error) {
        console.error("Erro ao carregar lista:", error);
        loadMoreBtn.textContent = 'Erro ao carregar';
    } finally {
        loadMoreBtn.disabled = false;
        loadMoreBtn.textContent = 'Carregar Mais';
    }
}

/** * 4. Exibe os detalhes de um Pokémon no painel direito. 
 * Esta parte foca na manipulação do DOM.
 */
function showPokemonDetails(pokemon) {
    const typesHtml = pokemon.types.map(t => createTypeBadge(t.type.name)).join('');
    
    // Extrai as estatísticas
    const statsHtml = pokemon.stats.map(stat => `
        <p><strong>${capitalize(stat.stat.name)}:</strong> ${stat.base_stat}</p>
    `).join('');

    detailsElement.innerHTML = `
        <div class="detail-card">
            <h2>${capitalize(pokemon.name)}</h2>
            <p>#${pokemon.id}</p>
            <img src="${getOfficialImageUrl(pokemon.id)}" alt="${pokemon.name}">
            
            <div class="detail-types">
                ${typesHtml}
            </div>

            <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
            <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
            
            <h3>Estatísticas Base</h3>
            ${statsHtml}
        </div>
    `;
}

// --- Event Listeners e Inicialização ---

loadMoreBtn.addEventListener('click', loadPokemonList);

// Inicialização: Carrega a primeira lista de Pokémon ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    loadPokemonList();
});