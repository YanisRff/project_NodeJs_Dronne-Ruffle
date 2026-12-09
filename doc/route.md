# REST route examples

The server currently implements `GET /` (welcome message) and `GET /health`
(health status). The routes below are examples of a conventional REST API for
managing drones; they are not implemented yet.

## Accounts

| Method   | Route             | Description                                                                   | Typical response                     |
| -------- | ----------------- | ----------------------------------------------------------------------------- | ------------------------------------ |
| `GET`    | `/api/users`      | List users; optionally filter with query parameters, e.g. `?status=available` | `200 OK` with an array               |
| `GET`    | `/api/drones/:id` | Get one drone                                                                 | `200 OK`, or `404 Not Found`         |
| `POST`   | `/api/drones`     | Create a drone                                                                | `201 Created` with the created drone |
| `PUT`    | `/api/drones/:id` | Replace a drone                                                               | `200 OK`, or `404 Not Found`         |
| `PATCH`  | `/api/drones/:id` | Update selected fields                                                        | `200 OK`, or `404 Not Found`         |
| `DELETE` | `/api/drones/:id` | Delete a drone                                                                | `204 No Content`, or `404 Not Found` |

Example drone representation:

```json
{
  "id": "drone-42",
  "model": "Falcon",
  "status": "available",
  "batteryLevel": 95
}
```

Create a drone with `POST /api/drones`:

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