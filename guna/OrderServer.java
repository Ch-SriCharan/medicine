// ============================================================
//  OrderServer.java  –  MediCart Simple Java HTTP Backend
//
//  PURPOSE:
//    Receives order data (JSON) from the frontend checkout form
//    and stores each order in an in-memory list, then prints
//    a summary to the console.
//
//  HOW TO RUN:
//    1. Compile:  javac OrderServer.java
//    2. Start:    java OrderServer
//    3. Server listens on http://localhost:8080
//
//  ENDPOINTS:
//    POST /placeOrder  –  Accepts JSON order, saves it, responds OK
//    GET  /orders      –  Returns all stored orders as JSON (for review)
// ============================================================

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

public class OrderServer {

    // -------------------------------------------------------
    //  In-memory storage for orders (for demo / learning).
    //  In a real app you would use a database instead.
    // -------------------------------------------------------
    private static final List<String> orders = new ArrayList<>();

    // Auto-incrementing order ID counter (thread-safe)
    private static final AtomicInteger orderIdCounter = new AtomicInteger(1000);

    // -------------------------------------------------------
    //  MAIN  –  Set up the HTTP server and register handlers
    // -------------------------------------------------------
    public static void main(String[] args) throws IOException {

        int port = 8080;

        // Create an HTTP server bound to localhost:8080
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        // Register URL path handlers
        server.createContext("/placeOrder", new PlaceOrderHandler());
        server.createContext("/orders",     new ViewOrdersHandler());

        server.start();

        System.out.println("==============================================");
        System.out.println("  MediCart Order Server started!");
        System.out.println("  Listening on http://localhost:" + port);
        System.out.println("  POST /placeOrder  – submit a new order");
        System.out.println("  GET  /orders      – view all stored orders");
        System.out.println("==============================================");
    }

    // -------------------------------------------------------
    //  PlaceOrderHandler  –  handles POST /placeOrder
    // -------------------------------------------------------
    static class PlaceOrderHandler implements HttpHandler {

        @Override
        public void handle(HttpExchange exchange) throws IOException {

            // Allow CORS so the browser frontend can call this server
            addCorsHeaders(exchange);

            // Handle OPTIONS preflight request (browser sends this before POST)
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                // Only POST is allowed on this endpoint
                sendResponse(exchange, 405, "Method Not Allowed");
                return;
            }

            // -- Read the request body (JSON from the frontend) --
            InputStream requestBody = exchange.getRequestBody();
            String orderJson = new String(requestBody.readAllBytes(), StandardCharsets.UTF_8);
            requestBody.close();

            // -- Assign a unique order ID and timestamp --
            int    orderId   = orderIdCounter.getAndIncrement();
            String timestamp = LocalDateTime.now()
                                  .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

            // -- Build a stored record string --
            // In a real system you would parse the JSON properly
            // (e.g. using Jackson or Gson). For this beginner demo
            // we store the raw JSON with an ID and timestamp.
            String record = "{\n" +
                "  \"orderId\": " + orderId + ",\n" +
                "  \"timestamp\": \"" + timestamp + "\",\n" +
                "  \"orderData\": " + orderJson + "\n" +
                "}";

            // -- Save to in-memory list --
            synchronized (orders) {
                orders.add(record);
            }

            // -- Print to console so students can see the order --
            System.out.println("\n--- NEW ORDER #" + orderId + " [" + timestamp + "] ---");
            System.out.println(orderJson);
            System.out.println("------------------------------------------");

            // -- Send success response to the browser --
            String response = "{\"status\":\"success\",\"orderId\":" + orderId + "}";
            sendResponse(exchange, 200, response);
        }
    }

    // -------------------------------------------------------
    //  ViewOrdersHandler  –  handles GET /orders
    //  Returns all stored orders so you can review them.
    // -------------------------------------------------------
    static class ViewOrdersHandler implements HttpHandler {

        @Override
        public void handle(HttpExchange exchange) throws IOException {

            addCorsHeaders(exchange);

            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            // Build JSON array of all orders
            StringBuilder sb = new StringBuilder("[\n");
            synchronized (orders) {
                for (int i = 0; i < orders.size(); i++) {
                    sb.append(orders.get(i));
                    if (i < orders.size() - 1) sb.append(",\n");
                }
            }
            sb.append("\n]");

            sendResponse(exchange, 200, sb.toString());
        }
    }

    // -------------------------------------------------------
    //  Helper: add CORS headers so the browser doesn't block
    //  requests from file:// or localhost origins.
    // -------------------------------------------------------
    private static void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin",  "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
        exchange.getResponseHeaders().add("Content-Type", "application/json");
    }

    // -------------------------------------------------------
    //  Helper: write a plain text/JSON response
    // -------------------------------------------------------
    private static void sendResponse(HttpExchange exchange, int statusCode, String body)
            throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(statusCode, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }
}
