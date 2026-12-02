<?php

namespace Izumi\Backend\app\Shared;

final class Router
{
    /** @var array<int, array{
     *     method: string,
     *     path: string,
     *     handler: callable,
     *     protected: bool
     * }>
     */
    private array $routes = [];

    /**
     * Guard used for protected routes. Must return the authenticated
     * user (or any truthy value) when the request is authenticated,
     * or null otherwise.
     *
     * @var ?\Closure(): mixed
     */
    private ?\Closure $authGuard = null;

    /**
     * Sets the guard that decides whether a request is authenticated.
     * Protected routes are denied (401) when no guard is set, so a
     * missing guard fails closed instead of leaving routes public.
     */
    public function setAuthGuard(\Closure $authGuard): void
    {
        $this->authGuard = $authGuard;
    }

    public function get(string $path, callable $handler, bool $protected = false): void
    {
        $this->add('GET', $path, $handler, $protected);
    }

    public function post(string $path, callable $handler, bool $protected = false): void
    {
        $this->add('POST', $path, $handler, $protected);
    }

    public function put(string $path, callable $handler, bool $protected = false): void
    {
        $this->add('PUT', $path, $handler, $protected);
    }

    public function delete(string $path, callable $handler, bool $protected = false): void
    {
        $this->add('DELETE', $path, $handler, $protected);
    }

    private function add(
        string $method,
        string $path,
        callable $handler,
        bool $protected = false
    ): void {
        $this->routes[] = [
            'method' => $method,
            'path' => $path,
            'handler' => $handler,
            'protected' => $protected,
        ];
    }

    /** @return array<int, array{method: string, path: string, handler: callable, protected: bool}> */
    public function routes(): array
    {
        return $this->routes;
    }

    public function dispatch(
        string $method,
        string $uri
    ): Response {
        $path = parse_url($uri, PHP_URL_PATH);

        if (!is_string($path) || $path === '') {
            $path = '/';
        }

        foreach ($this->routes as $route) {
            if ($route['method'] !== strtoupper($method)) {
                continue;
            }

            $parameters = $this->match(
                $route['path'],
                $path
            );

            if ($parameters === null) {
                continue;
            }

            if ($route['protected']) {
                $user = $this->authGuard !== null ? ($this->authGuard)() : null;

                if ($user === null) {
                    return new Response(
                        ['error' => 'Not authenticated'],
                        401
                    );
                }
            }

            $request = new Request(
                method: strtoupper($method),
                uri: $uri,
                body: file_get_contents('php://input') ?: '',
                query: $_GET,
                params: $parameters,
            );

            $response = ($route['handler'])($request);

            if (!$response instanceof Response) {
                throw new \LogicException(
                    'Route handler must return a Response.'
                );
            }

            return $response;
        }

        return new Response(
            ['error' => 'Route not found'],
            404
        );
    }

    private function match(
        string $route,
        string $path
    ): ?array {
        $routeParts = $this->splitPath($route);
        $pathParts = $this->splitPath($path);

        if (count($routeParts) !== count($pathParts)) {
            return null;
        }

        $parameters = [];

        foreach ($routeParts as $index => $part) {
            $pathPart = $pathParts[$index];

            if (
                str_starts_with($part, '{') &&
                str_ends_with($part, '}')
            ) {
                $name = trim($part, '{}');
                $parameters[$name] = $pathPart;

                continue;
            }

            if ($part !== $pathPart) {
                return null;
            }
        }

        return $parameters;
    }

    private function splitPath(string $path): array
    {
        if ($path === '/') {
            return [];
        }

        return explode('/', trim($path, '/'));
    }
}
