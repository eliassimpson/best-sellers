import { Client } from "pg";

export class DBRepo {
  client: typeof Client;

  constructor() {
    this.client = new Client({
      port: Number(Deno.env.get("DATABASE_PORT")),
      hostname: Deno.env.get("DATABASE_HOST"),
      database: Deno.env.get("DATABASE_NAME"),
      user: Deno.env.get("DATABASE_USER"),
      password: Deno.env.get("DATABASE_PASSWORD"),
    });
    this.client.tls;
  }

  public async startClient(): Promise<void> {
    await this.client.connect();
  }

  public async stopClient(): Promise<void> {
    await this.client.end();
  }

  public async addAuthor(names: string[]): Promise<number[]> {
    const authorIds: number[] = [];

    for (const name of names) {
      const query = `
        INSERT INTO authors (
          name
        ) VALUES (
          '${sanitize(name)}'
        ) ON CONFLICT (
          name
        ) DO UPDATE SET
          name = authors.name
        RETURNING id
        ;`;
      const authorRows = await this.client.query(query);
      authorIds.push(authorRows.rows[0].id);
    }
    return authorIds;
  }

  public async addBook(title: string, listId: number): Promise<number> {
    const query = `
      INSERT INTO books (
        title, list_id
      ) VALUES (
        '${sanitize(title)}', ${listId}
      ) ON CONFLICT (
        title
        ) DO UPDATE SET title = books.title
      RETURNING id
      ;`;
    const bookRows = await this.client.query(query);
    return bookRows.rows[0].id;
  }

  public async addBookAuthorAssociation(
    authorIds: number[],
    bookId: number,
  ): Promise<void> {
    for (const authorId of authorIds) {
      await this.client.query(`
        INSERT INTO author_book_associations (
         author_id, book_id
        ) VALUES (
          '${authorId}'
        , '${bookId}'
        ) ON CONFLICT (
          author_id, book_id
        ) DO NOTHING
        ;`);
    }
  }

  public async addList(name: string): Promise<number> {
    const query = `
      INSERT INTO lists (
        name
      ) VALUES (
        '${sanitize(name)}'
      ) ON CONFLICT (
        name
      ) DO UPDATE SET
        name = lists.name
      RETURNING id
      ;`;
    const listRows = await this.client.query(query);
    return listRows.rows[0].id;
  }
}

const sanitize = (query: string) => {
  return query.replace("'", "''");
};
