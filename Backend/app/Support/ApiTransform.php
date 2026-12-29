<?php

namespace App\Support;

use Illuminate\Support\Str;

final class ApiTransform
{
    public static function item(object|array|null $item): ?array
    {
        if ($item === null) {
            return null;
        }

        $array = is_object($item) ? $item->toArray() : $item;
        $result = [];

        foreach ($array as $key => $value) {
            $camelKey = Str::camel((string) $key);
            if ($camelKey === 'userId') {
                $camelKey = 'usuarioId';
            } elseif ($camelKey === 'espacioId') {
                $camelKey = 'espacioId';
            } elseif ($camelKey === 'eventoId') {
                $camelKey = 'eventoId';
            }
            $result[$camelKey] = $value;
        }

        if (array_key_exists('creado_en', $array)) {
            $result['creadoEn'] = $array['creado_en'];
        }
        if (array_key_exists('precio_hora', $array)) {
            $result['precioHora'] = $array['precio_hora'];
        }

        return $result;
    }

    public static function collection(iterable $items): array
    {
        $result = [];
        foreach ($items as $item) {
            $result[] = self::item($item);
        }
        return $result;
    }
}
