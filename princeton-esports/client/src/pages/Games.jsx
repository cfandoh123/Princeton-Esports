import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useGameStore from '../stores/gameStore';
import './Games.css';

export default function Games() {
  const { games, categories, loading, fetchGames, fetchCategories } = useGameStore();
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetchGames();
    fetchCategories();
  }, [fetchGames, fetchCategories]);

  useEffect(() => {
    fetchGames(selectedCategory || undefined);
  }, [selectedCategory, fetchGames]);

  return (
    <div className="games-page">
      <h1>Games</h1>
      <div className="category-filters">
        <button
          className={`category-btn ${!selectedCategory ? 'active' : ''}`}
          onClick={() => setSelectedCategory('')}
        >All</button>
        {categories.map(cat => (
          <button
            key={cat}
            className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >{cat}</button>
        ))}
      </div>

      <div className="games-grid">
        {games.map(game => (
          <Link key={game.id} to={`/games/${game.slug}`} className="game-card card">
            <div className="game-card-header">
              <h3>{game.name}</h3>
              <span className="game-category">{game.category}</span>
            </div>
            {game.has_ranked && <span className="ranked-tag">Ranked</span>}
            {game.max_team_size && <span className="team-size">{game.max_team_size}v{game.max_team_size}</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
