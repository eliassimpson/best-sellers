CREATE TABLE IF NOT EXISTS authors
  ( id SERIAL PRIMARY KEY
  , name VARCHAR UNIQUE NOT NULL
  );

CREATE TABLE IF NOT EXISTS lists
  ( id SERIAL PRIMARY KEY
  , name VARCHAR UNIQUE NOT NULL
  );

CREATE TABLE IF NOT EXISTS books
  ( id SERIAL PRIMARY KEY
  , title VARCHAR UNIQUE NOT NULL
  , list_id INT REFERENCES lists (id) NOT NULL
  );

CREATE TABLE IF NOT EXISTS author_book_associations
  ( book_id INT REFERENCES books (id) NOT NULL
  , author_id INT REFERENCES authors (id) NOT NULL
  , UNIQUE (book_id, author_id)
  );

