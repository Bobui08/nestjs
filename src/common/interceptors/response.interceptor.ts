import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, Observable } from 'rxjs';
import { HttpMessage } from 'src/global/globalEnum';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T> {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp(); // Nó chuyển context tổng quát sang HTTP context, Sau khi switch xong, bạn mới có quyền dùng: ctx.getRequest(), ctx.getResponse()
    const response = ctx.getResponse(); // Lấy đối tượng response ra từ HTTP context
    const statusCode = response.statusCode;

    const message = this.reflector.get<string>( // Lấy message tùy chỉnh từ decorator @SetMetadata trong controller nếu có
      RESPONSE_MESSAGE_KEY,
      context.getHandler(),
    );

    return next.handle().pipe(
      map((data) => {
        return {
          data,
          message: message || HttpMessage[statusCode],
          statusCode,
        };
      }),
    );
  }
}
