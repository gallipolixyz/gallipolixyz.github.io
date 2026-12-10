import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, ArrowRight } from 'lucide-react';

import { articlePath } from '../data/routes';
import { beginnerGuide } from '../data/beginnerGuide';
import { blogs } from '../data/blogs';
import { normalizeSearch } from '../utils/search';

export const BlogList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState('All Authors');
  const [selectedTag, setSelectedTag] = useState('All Tags');

  const authors = ['All Authors', ...Array.from(new Set(blogs.map((b) => b.author)))];
  const tags = ['All Tags', ...Array.from(new Set(blogs.flatMap((b) => b.tags || [])))];

  const query = normalizeSearch(searchTerm);
  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch = normalizeSearch([blog.title, blog.excerpt, blog.author, ...blog.tags].join('\n')).includes(query);

    const matchesAuthor =
      selectedAuthor === 'All Authors' || blog.author === selectedAuthor;

    const matchesTag =
      selectedTag === 'All Tags' || (blog.tags && blog.tags.includes(selectedTag));

    return matchesSearch && matchesAuthor && matchesTag;
  });

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-black text-custom-cyan pt-28 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-6">Blog</h1>
          <p className="text-center max-w-3xl mx-auto mb-12 text-lg font-mono text-zinc-300 leading-relaxed">
            Welcome to Gallipoli's blog section — your gateway to practical insights, tips, and
            stories from the world of cybersecurity.
          </p>
          <p className="mb-8 text-center">
            <Link to={beginnerGuide.path} lang="tr" hrefLang="tr" className="group inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 font-mono text-emerald-400 transition-colors hover:border-emerald-300 hover:bg-emerald-400/20 hover:text-emerald-300">
              {beginnerGuide.title}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </p>
        </motion.div>

        {/* Arama Çubuğu ve Filtreler */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <div className="max-w-4xl mx-auto mb-16 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="relative md:col-span-6">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-custom-cyan">
                <Search size={18} />
              </span>
              <input
                type="search"
                aria-label="Search articles"
                placeholder="Search blogs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-custom-cyan/5 border border-custom-cyan/30 text-custom-cyan placeholder-custom-cyan/40 rounded-lg pl-11 pr-4 py-2.5 focus:outline-none focus:border-custom-cyan transition-colors font-mono text-sm"
              />
            </div>

            <div className="relative md:col-span-3">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-custom-cyan">
                <Filter size={15} />
              </span>
              <select
                aria-label="Filter by topic"
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="w-full bg-black border border-custom-cyan/30 text-custom-cyan rounded-lg pl-9 pr-6 py-2.5 focus:outline-none focus:border-custom-cyan transition-colors font-mono text-xs appearance-none cursor-pointer truncate"
              >
                {tags.map((tag, index) => (
                  <option key={index} value={tag} className="bg-black text-custom-cyan">
                    {tag === 'All Tags' ? tag : `#${tag}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative md:col-span-3">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-custom-cyan">
                <Filter size={15} />
              </span>
              <select
                aria-label="Filter by author"
                value={selectedAuthor}
                onChange={(e) => setSelectedAuthor(e.target.value)}
                className="w-full bg-black border border-custom-cyan/30 text-custom-cyan rounded-lg pl-9 pr-6 py-2.5 focus:outline-none focus:border-custom-cyan transition-colors font-mono text-xs appearance-none cursor-pointer truncate"
              >
                {authors.map((author, index) => (
                  <option key={index} value={author} className="bg-black text-custom-cyan">
                    {author}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Blog Kartları Listesi */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch"
          initial="hidden"
          animate="show"
        >
          {filteredBlogs.length > 0 ? (
            filteredBlogs.map((blog, index) => (
              <motion.div
                key={blog.slug}
                className="h-full flex"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link
                  to={articlePath(blog.slug)}
                  className="group w-full flex flex-col justify-between bg-custom-cyan/5 border border-custom-cyan/30 rounded-lg overflow-hidden hover:bg-custom-cyan/10 hover:border-custom-cyan/50 transition-all duration-300 cursor-pointer"
                  style={{ textDecoration: 'none' }}
                >
                  {/* Blog Görseli (Kapsayıcı sabit yükseklikte ve object-cover ile taşma engellendi) */}
                  <div className="relative w-full h-52 overflow-hidden border-b border-custom-cyan/20 bg-black/40">
                    <img
                      src={blog.image}
                      alt={blog.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-col flex-grow justify-between p-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-3 text-white group-hover:text-custom-cyan transition-colors leading-snug">{blog.title}</h2>
                      <p className="text-zinc-400 font-mono text-sm mb-6 leading-relaxed">{blog.excerpt}</p>
                    </div>

                    <div className="flex flex-col gap-4 mt-auto">
                      {blog.tags && blog.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {blog.tags.map((tag, tIndex) => (
                            <span
                              key={tIndex}
                              className="text-xs font-mono px-2.5 py-1 rounded border border-zinc-700 text-zinc-300 bg-zinc-900"
                            >
                              <span className="text-custom-cyan">#</span>{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-custom-cyan/10">
                        <p className="text-xs text-zinc-500 font-mono">Author: <span className="text-zinc-300">{blog.author}</span></p>
                        <span className="inline-flex items-center text-custom-cyan font-mono text-xs hover:text-white transition">
                          Read More
                          <motion.span whileHover={{ x: 5 }} className="ml-1">
                            →
                          </motion.span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-16 text-custom-cyan/60 font-mono text-lg">
              No matching blogs found.
            </div>
          )}
        </motion.div>

        <motion.section className="text-center mt-24" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Want to Share Your Knowledge?</h2>
          <p className="font-mono text-zinc-300 mb-8 max-w-2xl mx-auto">
            If you have insights, experiences, or stories about cybersecurity, we’d love to hear from you.
            Contribute to our blog and inspire others in the community!
          </p>
          <a
            href="https://t.me/gallipolixyz"
            target="_blank"
            rel="noopener noreferrer"
            className="click-ripple interactive-hover group inline-flex items-center px-8 py-4 bg-custom-cyan/10 border-2 border-custom-cyan/50 rounded-lg font-mono text-lg text-custom-cyan hover:bg-custom-cyan/20 hover:border-white hover:text-white transition-all duration-300"
          >
            Share Your Article
            <span className="ml-2 transform group-hover:translate-x-1 transition-transform">→</span>
          </a>
        </motion.section>

      </div>
    </main>
  );
};

export default BlogList;
