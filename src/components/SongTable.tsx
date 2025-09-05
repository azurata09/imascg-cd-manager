import React, { useEffect, useState, useMemo } from 'react';

interface Song {
  name: string;
  type: string;
  tax_id: number;
  link: string;
  api: string;
  count: number;
}

const SongTable: React.FC = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [regexError, setRegexError] = useState<string | null>(null);
  const [isRegexSearch, setIsRegexSearch] = useState<boolean>(false);
  const [checkedTaxIds, setCheckedTaxIds] = useState<Set<number>>(() => {
    const storedTaxIds = localStorage.getItem('checkedTaxIds');
    return storedTaxIds ? new Set(JSON.parse(storedTaxIds)) : new Set();
  });

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const response = await fetch('/src/data/songs.json');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: Song[] = await response.json();
        setSongs(data);
      } catch (e: any) {
        setError(e.message);
        console.error("Failed to fetch songs:", e);
      }
    };

    fetchSongs();
  }, []);

  useEffect(() => {
    localStorage.setItem('checkedTaxIds', JSON.stringify(Array.from(checkedTaxIds)));
  }, [checkedTaxIds]);

  const handleCheckboxChange = (taxId: number, isChecked: boolean) => {
    setCheckedTaxIds((prev) => {
      const newSet = new Set(prev);
      if (isChecked) {
        newSet.add(taxId);
      } else {
        newSet.delete(taxId);
      }
      return newSet;
    });
  };

  const filteredSongs = useMemo(() => {
    if (!searchTerm) {
      setRegexError(null);
      return songs;
    }

    if (isRegexSearch) {
      try {
        const regex = new RegExp(searchTerm, 'i');
        setRegexError(null);
        return songs.filter(song =>
          regex.test(song.name)
        );
      } catch (e: any) {
        setRegexError("Invalid regular expression");
        return [];
      }
    } else {
      setRegexError(null);
      return songs.filter(song =>
        song.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  }, [songs, searchTerm, isRegexSearch]);

  if (error) {
    return <div className="text-red-500 text-center py-4">Error: {error}</div>;
  }

  if (songs.length === 0) {
    return <div className="text-center py-4 text-gray-400">Loading songs...</div>;
  }

  return (
    <div className="container mx-auto p-4 bg-gray-800 rounded-lg shadow-lg">
      <h1 className="text-3xl font-bold text-center mb-6 text-blue-400">Song List</h1>
      <div className="flex flex-col md:flex-row items-center mb-6 space-y-4 md:space-y-0 md:space-x-4">
        <input
          type="text"
          placeholder={isRegexSearch ? "Search by name (regex)..." : "Search by name..."}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-grow p-3 border border-gray-600 rounded-md bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <label className="flex items-center space-x-2 text-gray-300">
          <input
            type="checkbox"
            checked={isRegexSearch}
            onChange={(e) => setIsRegexSearch(e.target.checked)}
            className="form-checkbox h-5 w-5 text-blue-500 rounded focus:ring-blue-500"
          />
          <span>Regex Search</span>
        </label>
      </div>
      {regexError && <div className="text-red-400 text-sm mb-4 text-center">{regexError}</div>}
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-gray-700 rounded-lg overflow-hidden shadow-md">
          <thead className="bg-gray-600">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-200 uppercase tracking-wider"></th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Name</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Type</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Tax ID</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Count</th>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-600">
            {filteredSongs.map((song) => (
              <tr key={song.tax_id} className="hover:bg-gray-600 transition-colors duration-200">
                <td className="py-3 px-4">
                  <input
                    type="checkbox"
                    checked={checkedTaxIds.has(song.tax_id)}
                    onChange={(e) => handleCheckboxChange(song.tax_id, e.target.checked)}
                    className="form-checkbox h-4 w-4 text-blue-500 rounded focus:ring-blue-500"
                  />
                </td>
                <td className="py-3 px-4 text-gray-100" dangerouslySetInnerHTML={{ __html: song.name }}></td>
                <td className="py-3 px-4 text-gray-300">{song.type}</td>
                <td className="py-3 px-4 text-gray-300">{song.tax_id}</td>
                <td className="py-3 px-4 text-gray-300">{song.count}</td>
                <td className="py-3 px-4">
                  <a href={song.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                    Link
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SongTable;
