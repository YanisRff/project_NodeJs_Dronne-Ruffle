# REST route examples

In this documents, there is a explanation on all the route developped in this application. All route a divided in different section in the following order :

- [Accounts](#Accounts)
- [Sell Space](#Sell-Space)

## Accounts

| Method | Route | Description | Typical response |
| --- | --- | --- | --- |
| `GET` | `/Accounts` | get a list of all Accounts | `200 OK` with an array |
| `GET` | `/Accounts/:id` | Get one user | `200 OK`, or `404 Not Found` |
| `POST` | `/Accounts` | Create a user | `201 Created` with the created user |
| `PUT` | `/Accounts/:id` | Replace a user | `200 OK`, or `404 Not Found` |
| `PATCH` | `/Accounts/:id` | Update different field | `200 OK`, or `404 Not Found` |
| `DELETE` | `/Accounts/:id` | Delete a user | `204 No Content`, or `404 Not Found` |
| `GET` | `/Accounts/library/:id` | Get a list of all the vinyl from a Account; optionally filter with query parameters, e.g. `?genre=rock` | `200 OK` with an array |
| `GET` | `/Accounts/sellSpace/:id` | Get a list of all the sellSpace from a user | `200 OK` with an array |

Example user representation:

```json
{
  "id": 1,
  "f_name": "Francis",
  "l_name": "Cabrel",
  "email": "Fcabrel@gmail.com",
  "h_pwd": "hashed_pwd",
  "library_id" : 1
}
```

Create a user with `POST /api/users`:

```http
Content-Type: application/json

{
  "model": "Falcon",
  "status": "available",
  "batteryLevel": 95
}
```

The server would assign the new drone's `id` and return the created
representation with status `201 Created`.

Update only the status with `PATCH /api/drones/drone-42`:

```http
Content-Type: application/json

{
  "status": "in-flight"
}
```

Use nouns for resource paths and HTTP methods for actions. Return
`400 Bad Request` for invalid input, `404 Not Found` when a drone does not
exist, and `500 Internal Server Error` for unexpected server errors.

## Sell-Space

| Method | Route | Description | Typical response |
| --- | --- | --- | --- |
| `GET` | `/SellSpace` | get a list of all SellSpace; optionally filter with query parameters, e.g. `?genre=rock` | `200 OK` with an array |
| `GET` | `/SellSpace/:id` | Get one SellSpace | `200 OK`, or `404 Not Found` |
| `POST` | `/SellSpace` | Create a SellSpace | `201 Created` with the created user |
| `PUT` | `/SellSpace/:id` | Replace a SellSpace | `200 OK`, or `404 Not Found` |
| `PATCH` | `/SellSpace/:id` | Update different field | `200 OK`, or `404 Not Found` |
| `DELETE` | `/SellSpace/:id` | Delete a SellSpace | `204 No Content`, or `404 Not Found` |