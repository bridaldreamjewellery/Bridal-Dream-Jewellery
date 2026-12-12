# decrease-stock (Appwrite Function)

Lowers a product's stock every time an order is created, and sets `inStock`
to false when the stock reaches 0. Customers cannot edit products, so this has
to run on the Appwrite server.

Your values
- Database ID:        6b1aa41e00191df666ec
- Products table ID:  bridal_dream_products_table
- Orders table ID:    bridal_dream_orders_table

## Option A: Appwrite console (no tools to install)

1. Console -> your project -> Functions -> Create function -> start from scratch.
2. Name: decrease-stock. Runtime: Node.js (newest version offered).
3. Entrypoint: src/main.js    Build command: npm install
4. Execute access: leave EMPTY (it runs from events, nobody calls it).
5. Events -> add the order "create" event of your Orders table. It looks like:
   databases.6b1aa41e00191df666ec.tables.bridal_dream_orders_table.rows.*.create
   (pick it from the event list so the spelling matches your Appwrite version)
6. Scopes -> turn on read and write for rows/tables of the database
   (shown as rows.read and rows.write, plus databases.read if listed).
7. Settings -> Environment variables, add:
   DATABASE_ID        = 6b1aa41e00191df666ec
   PRODUCTS_TABLE_ID  = bridal_dream_products_table
8. Deployments -> Create deployment -> Manual -> upload decrease-stock.tar.gz
   (the .tar.gz next to this folder), tick "Activate deployment after build".
9. Wait until the deployment says Ready.

## Option B: Appwrite CLI

    npm install -g appwrite-cli
    appwrite login
    # add the "functions" block below to appwrite.config.json, then:
    appwrite push functions

    "functions": [
      {
        "$id": "decrease-stock",
        "name": "decrease-stock",
        "runtime": "node-22",
        "execute": [],
        "events": ["databases.6b1aa41e00191df666ec.tables.bridal_dream_orders_table.rows.*.create"],
        "timeout": 15,
        "enabled": true,
        "logging": true,
        "entrypoint": "src/main.js",
        "commands": "npm install",
        "scopes": ["rows.read", "rows.write"],
        "path": "functions/decrease-stock"
      }
    ]

Then add the two environment variables from step 7 in the console.

## Test it

1. In the console set a product's stock to 3 and inStock to true.
2. Place a Buy now order for 1 on the website.
3. Refresh the product row: stock should be 2.
   Order 2 more: stock 0 and inStock false, the product shows "Sold out".
4. If nothing changes: Functions -> decrease-stock -> Executions shows each run
   and its log. The usual causes are a wrong event name, missing scopes or a
   missing environment variable.

Not handled: cancelling an order does not give the stock back. Edit the
product's stock in the console when you cancel an order.
