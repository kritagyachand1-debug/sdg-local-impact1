
# Network Analysis – Bhaktapur Clean Ward

## 1. Introduction

This document explains the network communication used
by the Bhaktapur Clean Ward website.

## 2. HTTP Request and Response

The website uses the HTTP GET method through JavaScript
fetch() to request data from data.json.

Request:
- Method: GET
- Resource: data.json

Response:
- Status code: To be recorded during browser testing.
- Content type: To be recorded during browser testing.

## 3. HTTP Response Headers

Record three response headers from the browser Network tab.

| Header | Actual value | Meaning |
|---|---|---|
| Content-Type | To be recorded | Describes the response format |
| Cache-Control | To be recorded | Controls caching |
| ETag or Last-Modified | To be recorded | Helps validate cached content |

## 4. Browser Caching

Observe the second request for data.json.

Record:
- First request status:
- Second request status:
- Whether the response came from cache:
- Screenshot evidence:

Do not assume that the second request will return 304.
Record what actually happens.

## 5. URL Anatomy

Example URL:

https://username.github.io/sdg-local-impact/

- Scheme: HTTPS
- Host: username.github.io
- Path: /sdg-local-impact/

Replace the example username with the actual deployed URL.

## 6. DNS Lookup

Command:

nslookup username.github.io

Record the actual command output and explain
what the returned IP addresses represent.

## 7. Static and Dynamic Content

Static content:
- HTML structure
- CSS styling
- Images

Dynamic browser-side content:
- Records loaded using fetch()
- Search and filtering
- Sorting
- Favourite records
- Submitted reports

## 8. Screenshots

Add screenshots showing:
1. Website request in the Network tab.
2. data.json request and response.
3. Response headers.
4. Second request and caching behaviour.
5. DNS lookup result.

## 9. Conclusion

The website uses HTTP requests to load JSON data
and JavaScript to display and process that information.
HTTPS will provide encrypted communication when
the website is deployed using GitHub Pages.
Request URL :https://kritagyachand1-debug.github.io/sdg-local-impact1/data.json
Request method :GET
Status code: 200 OK (from disk cache)
cache-control: max-age=600
content-type: application/json; charset=utf-8
etag: W/"6b269c9d-106"
