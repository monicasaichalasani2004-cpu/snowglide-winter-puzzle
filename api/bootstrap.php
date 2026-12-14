
<?php

// ==========================================
// SNOWGLIDE PROJECT 3 - BACKEND BOOTSTRAP
// ==========================================

ini_set('display_errors', '0');
ini_set('log_errors', '1');

error_reporting(E_ALL);

// ==========================================
// RESPONSE HEADERS
// ==========================================

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

// ==========================================
// SECURE SESSION CONFIGURATION
// ==========================================

ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');

session_set_cookie_params([
    'httponly' => true,
    'secure' => !empty($_SERVER['HTTPS'])
        && $_SERVER['HTTPS'] !== 'off',
    'samesite' => 'Strict'
]);

session_start();

require_once __DIR__ . '/logic.php';

// ==========================================
// API ERROR HANDLING
// ==========================================

class ApiError extends Exception
{
    public $status;

    public function __construct($status, $message)
    {
        parent::__construct($message);
        $this->status = $status;
    }
}

function reject($status, $message)
{
    throw new ApiError($status, $message);
}

function respond($data = [], $status = 200)
{
    http_response_code($status);

    echo json_encode(
        ['ok' => $status < 400] + $data,
        JSON_INVALID_UTF8_SUBSTITUTE
    );

    exit;
}

// ==========================================
// DATABASE CONFIGURATION
// ==========================================

function databaseConfig()
{
    $config = [
        'host' => getenv('PUZZLE_DB_HOST'),
        'port' => getenv('PUZZLE_DB_PORT'),
        'user' => getenv('PUZZLE_DB_USER'),
        'pass' => getenv('PUZZLE_DB_PASS'),
        'name' => getenv('PUZZLE_DB_NAME')
    ];

    // Private configuration outside public_html.
    // Never commit database credentials to GitHub.

    $privateFile =
        dirname(__DIR__, 3)
        . '/snowglide_db_config.php';

    if (is_file($privateFile) && is_readable($privateFile)) {
        $privateConfig = require $privateFile;

        if (is_array($privateConfig)) {
            foreach ($config as $key => $value) {
                if ($value === false || $value === '') {
                    if (array_key_exists($key, $privateConfig)) {
                        $config[$key] = $privateConfig[$key];
                    }
                }
            }
        }
    }

    if (
        $config['port'] === false ||
        $config['port'] === ''
    ) {
        $config['port'] = 3306;
    }

    foreach (['host', 'user', 'pass', 'name'] as $key) {
        if (
            !is_string($config[$key]) ||
            trim($config[$key]) === ''
        ) {
            reject(
                503,
                'Database configuration is incomplete. '
                . 'Results are not saved.'
            );
        }
    }

    $port = filter_var(
        $config['port'],
        FILTER_VALIDATE_INT,
        [
            'options' => [
                'min_range' => 1,
                'max_range' => 65535
            ]
        ]
    );

    if ($port === false) {
        reject(503, 'Invalid database port configuration.');
    }

    $config['port'] = $port;

    return $config;
}

// ==========================================
// MYSQL DATABASE CONNECTION
// ==========================================

function db()
{
    if (!extension_loaded('mysqli')) {
        reject(
            503,
            'Database driver unavailable. Results are not saved.'
        );
    }

    mysqli_report(
        MYSQLI_REPORT_ERROR |
        MYSQLI_REPORT_STRICT
    );

    $config = databaseConfig();

    try {
        $connection = mysqli_init();

        if ($connection === false) {
            reject(503, 'Database initialization failed.');
        }

        $connection->options(
            MYSQLI_OPT_CONNECT_TIMEOUT,
            5
        );

        $connection->real_connect(
            $config['host'],
            $config['user'],
            $config['pass'],
            $config['name'],
            $config['port']
        );

        $connection->set_charset('utf8mb4');

        $connection->query(
            "SET time_zone = '+00:00'"
        );

        return $connection;

    } catch (mysqli_sql_exception $e) {

        // Log the error code without exposing credentials.
        error_log(
            'Snowglide database error code: '
            . $e->getCode()
        );

        if ((int) $e->getCode() === 1045) {
            reject(
                503,
                'Database authentication failed. '
                . 'Results are not saved.'
            );
        }

        if ((int) $e->getCode() === 1049) {
            reject(
                503,
                'Configured database is unavailable. '
                . 'Results are not saved.'
            );
        }

        reject(
            503,
            'Database connection unavailable. '
            . 'Results are not saved.'
        );
    }
}

// ==========================================
// PREPARED SQL STATEMENTS
// ==========================================

function q($sql, $types = '', ...$args)
{
    global $db;

    if (!($db instanceof mysqli)) {
        reject(503, 'Database connection unavailable.');
    }

    $statement = $db->prepare($sql);

    if ($types !== '') {
        $statement->bind_param($types, ...$args);
    }

    $statement->execute();

    return $statement;
}

function rows($sql, $types = '', ...$args)
{
    $statement = q($sql, $types, ...$args);

    $result = $statement->get_result();

    $records = $result->fetch_all(MYSQLI_ASSOC);

    $result->free();

    $statement->close();

    return $records;
}

function one($sql, $types = '', ...$args)
{
    return rows($sql, $types, ...$args)[0] ?? null;
}

// ==========================================
// INPUT VALIDATION
// ==========================================

function strfield($a, $k, $max = 64)
{
    $v = $a[$k] ?? null;

    if (
        !is_string($v) ||
        strlen($v) < 1 ||
        strlen($v) > $max
    ) {
        reject(422, 'Invalid ' . $k);
    }

    return $v;
}

function intfield($a, $k, $min, $max)
{
    $v = $a[$k] ?? null;

    if (
        !is_int($v) ||
        $v < $min ||
        $v > $max
    ) {
        reject(422, 'Invalid ' . $k);
    }

    return $v;
}

function choice($a, $k, $options)
{
    $v = strfield($a, $k);

    if (!in_array($v, $options, true)) {
        reject(422, 'Invalid ' . $k);
    }

    return $v;
}

// ==========================================
// AUTHENTICATED USER
// ==========================================

function uid()
{
    if (empty($_SESSION['uid'])) {
        reject(
            401,
            'Sign in to use saved features.'
        );
    }

    return (int) $_SESSION['uid'];
}

// ==========================================
// GAME EVENT STORAGE
// ==========================================

function event($u, $r, $type, $data = [])
{
    q(
        'INSERT INTO sg_events
        (user_id, run_id, event_type, details)
        VALUES (?, ?, ?, ?)',

        'iiss',

        $u,
        $r,
        $type,
        json_encode(
            $data,
            JSON_INVALID_UTF8_SUBSTITUTE
        )
    );
}

// ==========================================
// COMPLETED PUZZLE HISTORY
// ==========================================

function history($u)
{
    return rows(
        "SELECT
            r.id,
            r.status,
            r.moves,
            r.seconds,
            r.assisted,
            p.size,
            p.mode,
            p.difficulty

        FROM sg_runs r

        JOIN sg_puzzles p
            ON p.id = r.puzzle_id

        WHERE r.user_id = ?
            AND r.status = 'complete'

        ORDER BY
            r.finished_at DESC,
            r.id DESC

        LIMIT 100",

        'i',

        $u
    );
}

// ==========================================
// USER PROFILE AND PREFERENCES
// ==========================================

function profile($u)
{
    return one(
        'SELECT
            u.username,
            p.display_name,
            p.magic,
            p.story,
            f.palette,
            f.accent,
            f.scene,
            f.motion,
            f.audio_allowed

        FROM sg_users u

        JOIN sg_profiles p
            ON p.user_id = u.id

        JOIN sg_preferences f
            ON f.user_id = u.id

        WHERE u.id = ?',

        'i',

        $u
    );
}

// ==========================================
// SAVED AND COLLABORATIVE PUZZLE RUNS
// ==========================================

function runrow($id, $u, $lock = false)
{
    $sql =
        'SELECT
            r.*,
            p.size,
            p.mode,
            p.difficulty,
            p.board AS initial_board

        FROM sg_runs r

        JOIN sg_puzzles p
            ON p.id = r.puzzle_id

        WHERE r.id = ?

        AND (
            r.user_id = ?
            OR r.collaborator = ?
        )';

    if ($lock) {
        $sql .= ' FOR UPDATE';
    }

    $r = one(
        $sql,
        'iii',
        $id,
        $u,
        $u
    );

    if (!$r) {
        reject(404, 'Run not found.');
    }

    return $r;
}

// ==========================================
// SAFE PUBLIC PUZZLE RESPONSE
// ==========================================

function publicrun($r)
{
    $integerFields = [
        'id',
        'size',
        'moves',
        'seconds',
        'revision',
        'hints',
        'previews',
        'assisted',
        'user_id',
        'collaborator',
        'last_mover'
    ];

    foreach ($integerFields as $k) {
        $value = $r[$k] ?? null;

        $r[$k] = $value === null
            ? null
            : (int) $value;
    }

    $r['board'] = json_decode(
        $r['board'],
        true
    );

    $r['initial_board'] = json_decode(
        $r['initial_board'],
        true
    );

    unset($r['request_key']);

    return $r;
}

// ==========================================
// ADAPTIVE DIFFICULTY ELIGIBLE HISTORY
// ==========================================

function eligibleHistory($u)
{
    return rows(
        "SELECT
            r.id,
            r.status,
            r.moves,
            r.seconds,
            r.assisted,
            p.size

        FROM sg_runs r

        JOIN sg_puzzles p
            ON p.id = r.puzzle_id

        WHERE r.user_id = ?
            AND r.status = 'complete'
            AND r.assisted = 0
            AND p.size = 4

        ORDER BY
            r.finished_at DESC,
            r.id DESC

        LIMIT 3",

        'i',

        $u
    );
}
